from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks, UploadFile, File
from fastapi.responses import StreamingResponse, Response
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from typing import List, Optional, Dict
import pandas as pd
import io
from datetime import date, datetime
from app.core.database import get_db
from app.core.auth import get_current_user, get_jwt_payload, require_permissions, require_admin
from . import crud, schemas, service
from app.common import models as common_models

router = APIRouter(dependencies=[Depends(get_current_user), Depends(require_permissions('sales:read'))])

# Lookup endpoints - for dropdown values
@router.get("/lookup")
def get_lookup_values(db: Session = Depends(get_db)):
    """Get all lookup values organized by category for dropdown lists"""
    try:
        # Get all categories
        categories = ['industry', 'vertical', 'solution', 'stage', 'priority', 'source']
        result = {}
        
        for category in categories:
            values = crud.get_lookup_values_by_category(db, category, active_only=True)
            result[category] = [
                {
                    "id": v.id,
                    "category": v.category,
                    "value": v.value,
                    "display_name": v.display_name,
                    "description": v.description,
                    "sort_order": v.sort_order,
                    "is_active": v.is_active,
                    "created_at": v.created_at.isoformat() if v.created_at else None,
                    "updated_at": v.updated_at.isoformat() if v.updated_at else None
                }
                for v in values
            ]
        
        return result
        
    except Exception as e:
        print(f"Error fetching lookup values: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching lookup values: {str(e)}")

# Opportunity endpoints
@router.post("/opportunities/", response_model=schemas.Opportunity, dependencies=[Depends(require_permissions('sales:write'))])
def create_opportunity(opportunity: schemas.OpportunityCreate, db: Session = Depends(get_db), payload: dict = Depends(get_jwt_payload)):
    """Create a new sales opportunity"""
    # Check if opportunity_id already exists
    existing = crud.get_opportunity_by_code(db, opportunity.opportunity_id)
    if existing:
        raise HTTPException(status_code=400, detail="Opportunity ID already exists")

    # Non-admin users can only create for themselves; force sales_owner to their username
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")  # now email per auth; keep variable name for brevity
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)

    if not is_admin:
        # Override any provided sales_owner
        opportunity_dict = opportunity.model_dump()
        opportunity_dict["sales_owner"] = username
        opportunity = schemas.OpportunityCreate(**opportunity_dict)

    return crud.create_opportunity(db=db, opportunity=opportunity)

@router.get("/opportunities/", response_model=List[schemas.Opportunity])
def read_opportunities(
    skip: int = 0, 
    limit: int = 100,
    stage: Optional[str] = Query(None, description="Filter by stage"),
    sales_owner: Optional[str] = Query(None, description="Filter by sales owner"),
    db: Session = Depends(get_db),
    payload: dict = Depends(get_jwt_payload)
):
    """Get all opportunities with optional filtering"""
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")  # email
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)

    if is_admin:
        opportunities = crud.get_opportunities(db, skip=skip, limit=limit, stage=stage, sales_owner=sales_owner)
    else:
        # Team scoping: include self + direct reports
        owners = set()
        me = db.query(common_models.User).filter(common_models.User.email == username).first()
        if me:
            owners.add(me.email.lower())
            owners.add(me.username.lower())
            if '@' in me.email:
                owners.add(me.email.split('@')[0].lower())
            reports = db.query(common_models.User).filter(common_models.User.manager_id == me.id).all()
            for r in reports:
                owners.add((r.email or '').lower())
                if r.email and '@' in r.email:
                    owners.add(r.email.split('@')[0].lower())
                owners.add((r.username or '').lower())
        # If a sales_owner filter is provided, intersect it with allowed team identities
        if sales_owner:
            so = sales_owner.lower()
            so_local = so.split('@')[0] if '@' in so else so
            filter_set = {so, so_local}
            opportunities = crud.get_opportunities(db, skip=skip, limit=limit, stage=stage, sales_owners=list(owners & filter_set))
        else:
            opportunities = crud.get_opportunities(db, skip=skip, limit=limit, stage=stage, sales_owners=list(owners))
    return opportunities

# Export/Import endpoints (must be before parameterized routes)
@router.get("/opportunities/export", dependencies=[Depends(require_permissions('sales:export'))])
def export_opportunities(db: Session = Depends(get_db), payload: dict = Depends(get_jwt_payload)):
    """Export all sales opportunities to Excel with lookup tables in separate sheets"""
    print("DEBUG: Export endpoint called")
    try:
        # Get all opportunities from database
        print("DEBUG: Getting opportunities from database")
        perms = payload.get("perms") or []
        role = payload.get("role") or ""
        username = payload.get("sub")
        is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
        if is_admin:
            opportunities = crud.get_opportunities(db, skip=0, limit=10000, sales_owner=None)
        else:
            owners = set()
            me = db.query(common_models.User).filter(common_models.User.email == username).first()
            if me:
                owners.update([me.email.lower(), me.username.lower()])
                if '@' in me.email:
                    owners.add(me.email.split('@')[0].lower())
                reports = db.query(common_models.User).filter(common_models.User.manager_id == me.id).all()
                for r in reports:
                    owners.add((r.email or '').lower())
                    if r.email and '@' in r.email:
                        owners.add(r.email.split('@')[0].lower())
                    owners.add((r.username or '').lower())
            opportunities = crud.get_opportunities(db, skip=0, limit=10000, sales_owners=list(owners))
        print(f"DEBUG: Found {len(opportunities)} opportunities")
        
        # Convert opportunities to DataFrame
        data = []
        for opp in opportunities:
            data.append({
                'opportunity_id': opp.opportunity_id,
                'client_name': opp.client_name,
                'contact_person': opp.contact_person,
                'email': opp.email,
                'phone': opp.phone or '',
                'industry': opp.industry,
                'vertical': opp.vertical,
                'solution': opp.solution,
                'project_title': opp.project_title,
                'description': opp.description or '',
                'estimated_value': opp.estimated_value,
                'estimated_hours': opp.estimated_hours or '',
                'probability': opp.probability,
                'stage': opp.stage,
                'source': opp.source,
                'sales_owner': opp.sales_owner,
                'expected_close_date': opp.expected_close_date.strftime('%Y-%m-%d') if opp.expected_close_date else '',
                'priority': opp.priority,
                'region': opp.region or '',
                'po_number': opp.po_number or '',
                'po_date': opp.po_date.strftime('%Y-%m-%d') if opp.po_date else '',
                'po_value': opp.po_value or '',
                'po_received_date': opp.po_received_date.strftime('%Y-%m-%d') if opp.po_received_date else ''
            })
        
        print("DEBUG: Creating opportunities DataFrame")
        df_opportunities = pd.DataFrame(data)
        
        # Get all lookup values organized by category
        print("DEBUG: Getting lookup values")
        all_lookup_categories = crud.get_all_categories(db)
        lookup_data = {}
        
        for category_tuple in all_lookup_categories:
            category = category_tuple[0]
            values = crud.get_lookup_values_by_category(db, category, active_only=False)
            lookup_data[category] = [
                {
                    'value': v.value,
                    'display_name': v.display_name,
                    'description': v.description or '',
                    'sort_order': v.sort_order,
                    'is_active': v.is_active,
                    'created_at': v.created_at.strftime('%Y-%m-%d %H:%M:%S') if v.created_at else ''
                }
                for v in values
            ]
        
        # Create Excel file with multiple sheets
        print("DEBUG: Creating Excel file with multiple sheets and dropdown validation")
        output = io.BytesIO()
        
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            # Main opportunities sheet
            df_opportunities.to_excel(writer, index=False, sheet_name='Sales_Opportunities')
            
            # Get workbook and worksheet for adding data validation
            workbook = writer.book
            opportunities_ws = writer.sheets['Sales_Opportunities']
            
            # Lookup values sheets
            lookup_ranges = {}
            for category, values in lookup_data.items():
                if values:  # Only create sheet if there are values
                    df_lookup = pd.DataFrame(values)
                    sheet_name = f'Lookup_{category.title()}'
                    # Excel sheet names have a 31 character limit
                    if len(sheet_name) > 31:
                        sheet_name = sheet_name[:31]
                    df_lookup.to_excel(writer, index=False, sheet_name=sheet_name)
                    
                    # Store the range for data validation (value column)
                    lookup_ws = writer.sheets[sheet_name]
                    num_values = len(values)
                    lookup_ranges[category] = f"'{sheet_name}'!$A$2:$A${num_values + 1}"
            
            # Add data validation for dropdown columns
            from openpyxl.worksheet.datavalidation import DataValidation
            
            # Find column indices for dropdown fields
            column_mapping = {}
            for idx, col in enumerate(df_opportunities.columns, 1):
                if col in ['industry', 'vertical', 'solution', 'stage', 'priority', 'source']:
                    column_mapping[col] = idx
            
            # Add data validation for each dropdown column
            for field, col_idx in column_mapping.items():
                if field in lookup_ranges:
                    # Convert column index to letter (A=1, B=2, etc.)
                    col_letter = chr(64 + col_idx)
                    
                    # Create data validation rule
                    dv = DataValidation(
                        type="list",
                        formula1=lookup_ranges[field],
                        allow_blank=True,
                        showErrorMessage=True,
                        errorTitle="Invalid Selection",
                        error=f"Please select a value from the {field.title()} dropdown list."
                    )
                    
                    # Apply to the entire column (starting from row 2, after header)
                    dv.add(f"{col_letter}2:{col_letter}1048576")
                    opportunities_ws.add_data_validation(dv)
            
            # Create a reference sheet with instructions
            reference_data = [
                ['Sheet Name', 'Description', 'Purpose'],
                ['Sales_Opportunities', 'Main data with dropdown validation', 'Use this sheet for data entry'],
                ['Lookup_Industry', 'Industry categories', 'Reference only - DO NOT EDIT'],
                ['Lookup_Vertical', 'Vertical categories', 'Reference only - DO NOT EDIT'],
                ['Lookup_Solution', 'Solution categories', 'Reference only - DO NOT EDIT'],
                ['Lookup_Stage', 'Sales stages', 'Reference only - DO NOT EDIT'],
                ['Lookup_Priority', 'Priority levels', 'Reference only - DO NOT EDIT'],
                ['Lookup_Source', 'Lead sources', 'Reference only - DO NOT EDIT'],
                ['', '', ''],
                ['EXCEL FEATURES:', '', ''],
                ['✓ Dropdown validation in main sheet', '', ''],
                ['✓ Click cells in Industry/Vertical/Solution/Stage/Priority/Source columns', '', ''],
                ['✓ Dropdown arrows will appear for valid selections', '', ''],
                ['✓ Invalid entries will show error messages', '', ''],
                ['', '', ''],
                ['IMPORTANT NOTES:', '', ''],
                ['1. Main sheet has dropdown validation enabled', '', ''],
                ['2. Click on cells to see dropdown options', '', ''],
                ['3. DO NOT modify lookup sheets', '', ''],
                ['4. Contact admin to add new dropdown options', '', ''],
                ['5. Save as .xlsx to preserve validation', '', ''],
                ['', '', ''],
                ['DROPDOWN COLUMNS:', '', ''],
                ['- Industry: Select from Lookup_Industry sheet', '', ''],
                ['- Vertical: Select from Lookup_Vertical sheet', '', ''],
                ['- Solution: Select from Lookup_Solution sheet', '', ''],
                ['- Stage: Select from Lookup_Stage sheet', '', ''],
                ['- Priority: Select from Lookup_Priority sheet', '', ''],
                ['- Source: Select from Lookup_Source sheet', '', '']
            ]
            
            df_reference = pd.DataFrame(reference_data)
            df_reference.to_excel(writer, index=False, sheet_name='README', header=False)
            
            # Format the README sheet
            readme_ws = writer.sheets['README']
            from openpyxl.styles import Font, PatternFill
            
            # Make headers bold
            for row in [1, 9, 16, 24]:
                for col in range(1, 4):
                    cell = readme_ws.cell(row=row, column=col)
                    cell.font = Font(bold=True)
                    if row == 1:
                        cell.fill = PatternFill(start_color="CCE5FF", end_color="CCE5FF", fill_type="solid")
        
        output.seek(0)
        print(f"DEBUG: Excel file created, size: {len(output.getvalue())} bytes")
        
        return Response(
            content=output.getvalue(),
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f"attachment; filename=sales_opportunities_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"}
        )
    except Exception as e:
        print(f"DEBUG: Error in export: {str(e)}")
        import traceback
        print(f"DEBUG: Traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Error exporting data: {str(e)}")

@router.post("/opportunities/import", dependencies=[Depends(require_permissions('sales:import'))])
async def import_opportunities(
    file: UploadFile = File(...), 
    strategy: str = "overwrite",  # overwrite, merge, skip
    db: Session = Depends(get_db),
    payload: dict = Depends(get_jwt_payload)
):
    """
    Import sales opportunities from Excel file
    
    Strategies:
    - overwrite: Replace all fields with Excel data (default)
    - merge: Only update empty/null fields, keep existing data
    - skip: Don't update existing records at all
    """
    if not file.filename.endswith(('.xlsx', '.xls')):
        raise HTTPException(status_code=400, detail="File must be an Excel file (.xlsx or .xls)")
    
    if strategy not in ["overwrite", "merge", "skip"]:
        raise HTTPException(status_code=400, detail="Strategy must be 'overwrite', 'merge', or 'skip'")
    
    try:
        contents = await file.read()
        df = pd.read_excel(io.BytesIO(contents))
        
        imported_count = 0
        updated_count = 0
        errors = []
        perms = payload.get("perms") or []
        role = payload.get("role") or ""
        username = payload.get("sub")
        is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
        
        # Expected columns
        required_columns = ['opportunity_id', 'client_name', 'contact_person', 'email', 'project_title', 'sales_owner']
        missing_columns = [col for col in required_columns if col not in df.columns]
        
        if missing_columns:
            raise HTTPException(
                status_code=400, 
                detail=f"Missing required columns: {missing_columns}. Please use the exported format."
            )
        
        for index, row in df.iterrows():
            try:
                # Convert row to opportunity data
                opportunity_data = {
                    'opportunity_id': str(row['opportunity_id']).strip(),
                    'client_name': str(row['client_name']).strip(),
                    'contact_person': str(row['contact_person']).strip(),
                    'email': str(row['email']).strip(),
                    'phone': str(row.get('phone', '')).strip() if pd.notna(row.get('phone')) else None,
                    'industry': str(row.get('industry', 'Unknown')).strip(),
                    'vertical': str(row.get('vertical', 'Unknown')).strip(),
                    'solution': str(row.get('solution', '')).strip() if pd.notna(row.get('solution')) and str(row.get('solution')).strip() else None,
                    'project_title': str(row['project_title']).strip(),
                    'description': str(row.get('description', '')).strip() if pd.notna(row.get('description')) else None,
                    'estimated_value': float(row.get('estimated_value', 0)),
                    'estimated_hours': float(row.get('estimated_hours', 0)) if pd.notna(row.get('estimated_hours')) and str(row.get('estimated_hours')).strip() else None,
                    'probability': int(row.get('probability', 50)),
                    'stage': str(row.get('stage', 'Lead')).strip(),
                    'source': str(row.get('source', 'Import')).strip(),
                    'sales_owner': str(row['sales_owner']).strip(),
                    'priority': str(row.get('priority', 'Medium')).strip(),
                    'region': str(row.get('region', '')).strip() if pd.notna(row.get('region')) and str(row.get('region')).strip() else None
                }
                
                # Handle date fields
                if pd.notna(row.get('expected_close_date')) and str(row.get('expected_close_date')).strip():
                    try:
                        if isinstance(row.get('expected_close_date'), str):
                            opportunity_data['expected_close_date'] = datetime.strptime(row.get('expected_close_date'), '%Y-%m-%d').date()
                        else:
                            opportunity_data['expected_close_date'] = row.get('expected_close_date').date()
                    except:
                        opportunity_data['expected_close_date'] = None
                else:
                    opportunity_data['expected_close_date'] = None
                
                # Handle PO fields
                opportunity_data['po_number'] = str(row.get('po_number', '')).strip() if pd.notna(row.get('po_number')) and str(row.get('po_number')).strip() else None
                opportunity_data['po_value'] = float(row.get('po_value', 0)) if pd.notna(row.get('po_value')) and str(row.get('po_value')).strip() else None
                
                if pd.notna(row.get('po_date')) and str(row.get('po_date')).strip():
                    try:
                        if isinstance(row.get('po_date'), str):
                            opportunity_data['po_date'] = datetime.strptime(row.get('po_date'), '%Y-%m-%d').date()
                        else:
                            opportunity_data['po_date'] = row.get('po_date').date()
                    except:
                        opportunity_data['po_date'] = None
                else:
                    opportunity_data['po_date'] = None
                
                if pd.notna(row.get('po_received_date')) and str(row.get('po_received_date')).strip():
                    try:
                        if isinstance(row.get('po_received_date'), str):
                            opportunity_data['po_received_date'] = datetime.strptime(row.get('po_received_date'), '%Y-%m-%d').date()
                        else:
                            opportunity_data['po_received_date'] = row.get('po_received_date').date()
                    except:
                        opportunity_data['po_received_date'] = None
                else:
                    opportunity_data['po_received_date'] = None
                
                # Check if opportunity already exists
                existing = crud.get_opportunity_by_code(db, opportunity_data['opportunity_id'])
                
                if existing:
                    # Enforce ownership for non-admins
                    if not is_admin and existing.sales_owner != username:
                        errors.append(f"Row {index+2}: Not authorized to update opportunity owned by {existing.sales_owner}")
                        continue
                    # Update existing opportunity
                    opportunity_update = schemas.OpportunityUpdate(**opportunity_data)
                    # Prevent non-admin from changing owner
                    if not is_admin and opportunity_update.sales_owner and opportunity_update.sales_owner != username:
                        errors.append(f"Row {index+2}: Cannot change sales owner")
                        continue
                    updated_opportunity, has_changes = crud.update_opportunity(db=db, opportunity_id=existing.id, opportunity=opportunity_update)
                    if has_changes:
                        updated_count += 1
                else:
                    # Create new opportunity; force owner for non-admins
                    if not is_admin:
                        opportunity_data['sales_owner'] = username
                    opportunity_create = schemas.OpportunityCreate(**opportunity_data)
                    crud.create_opportunity(db=db, opportunity=opportunity_create)
                    imported_count += 1
                
            except Exception as e:
                errors.append(f"Row {index+2}: {str(e)}")
                continue
        
        return {
            "success": True,
            "imported_count": imported_count,
            "updated_count": updated_count,
            "total_rows": len(df),
            "errors": errors
        }
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing Excel file: {str(e)}")

# Bid approvals feature removed to keep sales module lean.

@router.get("/opportunities/template")
def download_template():
    """Download Excel template with sample data"""
    try:
        # Create sample data structure
        template_data = {
            'opportunity_id': ['OPP-001', 'OPP-002'],
            'client_name': ['ABC Corp', 'XYZ Ltd'],
            'contact_person': ['John Doe', 'Jane Smith'],
            'email': ['john@abc.com', 'jane@xyz.com'],
            'phone': ['+91-9876543210', '+91-9876543456'],
            'industry': ['Renewable Energy', 'Data Centres'],
            'vertical': ['SOLAR', 'EMS'],
            'solution': ['SCADA', 'Cloud'],
            'project_title': ['Website Development', 'ERP Implementation'],
            'description': ['Corporate website with CMS', 'Full ERP system deployment'],
            'estimated_value': [25000, 150000],
            'estimated_hours': [200, 1200],
            'probability': [75, 60],
            'stage': ['Proposal', 'Negotiation'],
            'source': ['Website', 'Referral'],
            'sales_owner': ['Alice Johnson', 'Bob Wilson'],
            'expected_close_date': ['2025-09-15', '2025-12-31'],
            'priority': ['High', 'Medium'],
            'region': ['North India', 'South India'],
            'po_number': ['PO-2025-001', ''],
            'po_date': ['2025-08-01', ''],
            'po_value': [25000, ''],
            'po_received_date': ['2025-08-05', '']
        }
        
        df = pd.DataFrame(template_data)
        
        # Create BytesIO buffer
        output = io.BytesIO()
        
        # Use openpyxl engine for proper Excel format
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name='Sales_Opportunities_Template')
        
        output.seek(0)
        
        return Response(
            content=output.getvalue(),
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": "attachment; filename=sales_opportunities_template.xlsx"}
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating template: {str(e)}")


# Lookup Values endpoints
@router.get("/lookup/{category}", response_model=List[schemas.LookupValue])
def get_lookup_values(category: str, active_only: bool = True, db: Session = Depends(get_db)):
    """Get lookup values for a specific category (industry, vertical, stage, priority, source)"""
    return crud.get_lookup_values_by_category(db, category, active_only)


@router.get("/lookup", response_model=Dict[str, List[schemas.LookupValue]])
def get_all_lookup_categories(db: Session = Depends(get_db)):
    """Get all available lookup categories"""
    categories = crud.get_all_categories(db)
    result = {}
    for category_tuple in categories:
        category = category_tuple[0]
        result[category] = crud.get_lookup_values_by_category(db, category, active_only=True)
    return result


@router.post("/lookup", response_model=schemas.LookupValue)
def create_lookup_value(lookup: schemas.LookupValueCreate, db: Session = Depends(get_db)):
    """Create a new lookup value"""
    return crud.create_lookup_value(db, lookup)


@router.put("/lookup/{lookup_id}", response_model=schemas.LookupValue)
def update_lookup_value(lookup_id: int, lookup: schemas.LookupValueUpdate, db: Session = Depends(get_db)):
    """Update an existing lookup value"""
    db_lookup = crud.update_lookup_value(db, lookup_id, lookup)
    if not db_lookup:
        raise HTTPException(status_code=404, detail="Lookup value not found")
    return db_lookup


@router.delete("/lookup/{lookup_id}")
def delete_lookup_value(lookup_id: int, db: Session = Depends(get_db)):
    """Delete (deactivate) a lookup value"""
    db_lookup = crud.delete_lookup_value(db, lookup_id)
    if not db_lookup:
        raise HTTPException(status_code=404, detail="Lookup value not found")
    return {"message": "Lookup value deactivated successfully"}

@router.get("/opportunities/{opportunity_id}", response_model=schemas.Opportunity)
def read_opportunity(opportunity_id: int, db: Session = Depends(get_db), payload: dict = Depends(get_jwt_payload)):
    """Get a specific opportunity by ID"""
    db_opportunity = crud.get_opportunity(db, opportunity_id=opportunity_id)
    if db_opportunity is None:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    # Restrict non-admins to their own opportunities
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    user_local = username.split('@')[0] if isinstance(username, str) and '@' in username else username
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    if not is_admin and (
        db_opportunity.sales_owner.lower() != (username or '').lower()
        and db_opportunity.sales_owner.lower() != (user_local or '').lower()
    ):
        raise HTTPException(status_code=403, detail="Not authorized to view this opportunity")
    return db_opportunity

@router.put("/opportunities/{opportunity_id}", response_model=schemas.Opportunity, dependencies=[Depends(require_permissions('sales:write'))])
def update_opportunity(
    opportunity_id: int, 
    opportunity: schemas.OpportunityUpdate, 
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    payload: dict = Depends(get_jwt_payload)
):
    """Update an opportunity"""
    # Ownership check for non-admins
    existing = crud.get_opportunity(db, opportunity_id)
    if existing is None:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    user_local = username.split('@')[0] if isinstance(username, str) and '@' in username else username
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    if not is_admin and (
        existing.sales_owner.lower() != (username or '').lower()
        and existing.sales_owner.lower() != (user_local or '').lower()
    ):
        raise HTTPException(status_code=403, detail="Not authorized to update this opportunity")
    # Prevent non-admins from reassigning owner
    if not is_admin and opportunity.sales_owner is not None and (
        opportunity.sales_owner.lower() != (username or '').lower()
        and opportunity.sales_owner.lower() != (user_local or '').lower()
    ):
        raise HTTPException(status_code=400, detail="Cannot change sales owner")
    db_opportunity, has_changes = crud.update_opportunity(db, opportunity_id=opportunity_id, opportunity=opportunity)
    
    # If stage changed to Won, trigger auto-conversion in background
    if opportunity.stage == "Won":
        background_tasks.add_task(handle_opportunity_won, db, opportunity_id)
    
    return db_opportunity

@router.delete("/opportunities/{opportunity_id}", dependencies=[Depends(require_permissions('sales:write'))])
def delete_opportunity(opportunity_id: int, db: Session = Depends(get_db), payload: dict = Depends(get_jwt_payload)):
    """Delete an opportunity"""
    # Ownership check for non-admins
    existing = crud.get_opportunity(db, opportunity_id)
    if existing is None:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    user_local = username.split('@')[0] if isinstance(username, str) and '@' in username else username
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    if not is_admin and (
        existing.sales_owner.lower() != (username or '').lower()
        and existing.sales_owner.lower() != (user_local or '').lower()
    ):
        raise HTTPException(status_code=403, detail="Not authorized to delete this opportunity")
    success = crud.delete_opportunity(db, opportunity_id)
    return {"message": "Opportunity deleted successfully"}

# Sales Activity endpoints
@router.post("/activities/", response_model=schemas.SalesActivity, dependencies=[Depends(require_permissions('sales:write'))])
def create_sales_activity(activity: schemas.SalesActivityCreate, db: Session = Depends(get_db), payload: dict = Depends(get_jwt_payload)):
    """Create a new sales activity"""
    # Non-admins can only add activities on their opportunities and as themselves
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    user_local = username.split('@')[0] if isinstance(username, str) and '@' in username else username
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    if not is_admin:
        opp = crud.get_opportunity(db, activity.opportunity_id)
        if opp is None or (
            opp.sales_owner.lower() != (username or '').lower()
            and opp.sales_owner.lower() != (user_local or '').lower()
        ):
            raise HTTPException(status_code=403, detail="Not authorized to add activity for this opportunity")
        activity_dict = activity.model_dump()
        activity_dict["sales_person"] = username
        activity = schemas.SalesActivityCreate(**activity_dict)
    return crud.create_sales_activity(db=db, activity=activity)

@router.get("/activities/opportunity/{opportunity_id}", response_model=schemas.PaginatedActivities)
def get_opportunity_activities(opportunity_id: int, skip: int = 0, limit: int = 50, db: Session = Depends(get_db), payload: dict = Depends(get_jwt_payload)):
    """Get activities for a specific opportunity with pagination"""
    # Ownership check for non-admins
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    user_local = username.split('@')[0] if isinstance(username, str) and '@' in username else username
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    if not is_admin:
        opp = crud.get_opportunity(db, opportunity_id)
        if opp is None or (
            opp.sales_owner.lower() != (username or '').lower()
            and opp.sales_owner.lower() != (user_local or '').lower()
        ):
            raise HTTPException(status_code=403, detail="Not authorized to view activities for this opportunity")
    items, total = crud.get_activities_by_opportunity(db, opportunity_id, skip=skip, limit=limit)
    return {"items": items, "total": total, "skip": skip, "limit": limit}

@router.get("/activities/upcoming/", response_model=List[schemas.SalesActivity])
def get_upcoming_activities(
    sales_person: Optional[str] = Query(None, description="Filter by sales person"),
    days_ahead: int = Query(7, description="Number of days ahead to look"),
    db: Session = Depends(get_db),
    payload: dict = Depends(get_jwt_payload)
):
    """Get upcoming activities that need attention"""
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    effective_person = sales_person if is_admin else username
    return crud.get_upcoming_activities(db, sales_person=effective_person, days_ahead=days_ahead)

# Proposal endpoints
@router.post("/proposals/", response_model=schemas.Proposal, dependencies=[Depends(require_permissions('sales:write'))])
def create_proposal(proposal: schemas.ProposalCreate, db: Session = Depends(get_db), payload: dict = Depends(get_jwt_payload)):
    """Create a new proposal"""
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    user_local = username.split('@')[0] if isinstance(username, str) and '@' in username else username
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    if not is_admin:
        opp = crud.get_opportunity(db, proposal.opportunity_id)
        if opp is None or (
            opp.sales_owner.lower() != (username or '').lower()
            and opp.sales_owner.lower() != (user_local or '').lower()
        ):
            raise HTTPException(status_code=403, detail="Not authorized to add proposal for this opportunity")
        # Force created_by to current user
        proposal_dict = proposal.model_dump()
        proposal_dict["created_by"] = username
        proposal = schemas.ProposalCreate(**proposal_dict)
    return crud.create_proposal(db=db, proposal=proposal)

@router.get("/proposals/opportunity/{opportunity_id}", response_model=List[schemas.Proposal])
def get_opportunity_proposals(opportunity_id: int, db: Session = Depends(get_db), payload: dict = Depends(get_jwt_payload)):
    """Get all proposals for a specific opportunity"""
    # Ownership check for non-admins
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    if not is_admin:
        opp = crud.get_opportunity(db, opportunity_id)
        if opp is None or opp.sales_owner != username:
            raise HTTPException(status_code=403, detail="Not authorized to view proposals for this opportunity")
    return crud.get_proposals_by_opportunity(db, opportunity_id)

@router.put("/proposals/{proposal_id}", response_model=schemas.Proposal, dependencies=[Depends(require_permissions('sales:write'))])
def update_proposal(proposal_id: int, proposal: schemas.ProposalUpdate, db: Session = Depends(get_db), payload: dict = Depends(get_jwt_payload)):
    """Update a proposal"""
    # Ownership check for non-admins (via proposal's opportunity)
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    user_local = username.split('@')[0] if isinstance(username, str) and '@' in username else username
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    if not is_admin:
        existing = db.query(crud.models.Proposal).filter(crud.models.Proposal.id == proposal_id).first()
        if not existing:
            raise HTTPException(status_code=404, detail="Proposal not found")
        opp = crud.get_opportunity(db, existing.opportunity_id)
        if opp is None or (
            opp.sales_owner.lower() != (username or '').lower()
            and opp.sales_owner.lower() != (user_local or '').lower()
        ):
            raise HTTPException(status_code=403, detail="Not authorized to update this proposal")
    db_proposal = crud.update_proposal(db, proposal_id=proposal_id, proposal=proposal)
    if db_proposal is None:
        raise HTTPException(status_code=404, detail="Proposal not found")
    return db_proposal

# Conversion endpoints
@router.post("/convert/{opportunity_id}", dependencies=[Depends(require_permissions('sales:write'))])
def convert_opportunity_to_project(
    opportunity_id: int,
    conversion_request: schemas.ConversionRequest,
    db: Session = Depends(get_db),
    payload: dict = Depends(get_jwt_payload)
):
    """Manually convert an opportunity to a project"""
    try:
        # Ownership check for non-admins
        perms = payload.get("perms") or []
        role = payload.get("role") or ""
        username = payload.get("sub")
        user_local = username.split('@')[0] if isinstance(username, str) and '@' in username else username
        is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
        if not is_admin:
            opp = crud.get_opportunity(db, opportunity_id)
            if opp is None or (
                opp.sales_owner.lower() != (username or '').lower()
                and opp.sales_owner.lower() != (user_local or '').lower()
            ):
                raise HTTPException(status_code=403, detail="Not authorized to convert this opportunity")
        result = crud.convert_opportunity_to_project(
            db=db,
            opportunity_id=opportunity_id,
            converted_by=conversion_request.converted_by if hasattr(conversion_request, 'converted_by') else "Manual",
            project_manager=conversion_request.project_manager,
            convert_value=conversion_request.convert_value,
            notes=conversion_request.notes
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/conversions/", response_model=List[schemas.ConversionLog])
def get_conversion_logs(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), payload: dict = Depends(get_jwt_payload)):
    """Get all conversion logs"""
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    user_local = username.split('@')[0] if isinstance(username, str) and '@' in username else username
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    q = db.query(crud.models.ConversionLog)
    if not is_admin:
        # Team scoping: join opportunities and filter by allowed owners (self + direct reports)
        owners = set()
        me = db.query(common_models.User).filter(common_models.User.email == username).first()
        if me:
            owners.update([(me.email or '').lower(), (me.username or '').lower()])
            if me.email and '@' in me.email:
                owners.add(me.email.split('@')[0].lower())
            reports = db.query(common_models.User).filter(common_models.User.manager_id == me.id).all()
            for r in reports:
                if r.email:
                    owners.add(r.email.lower())
                    if '@' in r.email:
                        owners.add(r.email.split('@')[0].lower())
                if r.username:
                    owners.add(r.username.lower())
        q = q.join(crud.models.Opportunity, crud.models.Opportunity.id == crud.models.ConversionLog.opportunity_id)
        if owners:
            q = q.filter(func.lower(crud.models.Opportunity.sales_owner).in_(list(owners)))
    return q.offset(skip).limit(limit).all()

# Analytics endpoints
@router.get("/analytics/pipeline", response_model=schemas.SalesPipelineAnalytics)
def get_sales_pipeline_analytics(
    sales_person: Optional[str] = Query(None, description="Filter by sales person"),
    date_from: Optional[date] = Query(None, description="Start date for analysis"),
    date_to: Optional[date] = Query(None, description="End date for analysis"),
    db: Session = Depends(get_db),
    payload: dict = Depends(get_jwt_payload)
):
    """Get comprehensive sales pipeline analytics"""
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    if is_admin:
        effective_person = sales_person
        return crud.get_sales_pipeline_analytics(
            db, sales_person=effective_person, date_from=date_from, date_to=date_to
        )
    # Non-admins: team scope (self + direct reports)
    owners = set()
    me = db.query(common_models.User).filter(common_models.User.email == username).first()
    if me:
        owners.update([(me.email or '').lower(), (me.username or '').lower()])
        if me.email and '@' in me.email:
            owners.add(me.email.split('@')[0].lower())
        reports = db.query(common_models.User).filter(common_models.User.manager_id == me.id).all()
        for r in reports:
            if r.email:
                owners.add(r.email.lower())
                if '@' in r.email:
                    owners.add(r.email.split('@')[0].lower())
            if r.username:
                owners.add(r.username.lower())
    return crud.get_sales_pipeline_analytics(
        db, date_from=date_from, date_to=date_to, sales_owners=list(owners)
    )

@router.get("/analytics/performance/{sales_person}", response_model=schemas.SalesPerformance)
def get_sales_performance(
    sales_person: str,
    target_period: Optional[str] = Query(None, description="Target period (e.g., Q1-2025)"),
    db: Session = Depends(get_db),
    payload: dict = Depends(get_jwt_payload)
):
    """Get individual sales person performance metrics"""
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    effective_person = sales_person if is_admin else username
    return crud.get_sales_performance(db, sales_person=effective_person, target_period=target_period)

@router.get("/analytics/performance/", response_model=schemas.SalesPerformance)
def get_team_or_overall_performance(
    target_period: Optional[str] = Query(None, description="Target period (e.g., Q1-2025)"),
    db: Session = Depends(get_db),
    payload: dict = Depends(get_jwt_payload)
):
    """Get performance metrics. Admins see overall by default; non-admins get team aggregate (self + reports)."""
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    if is_admin:
        # Overall performance (no owner filter)
        return crud.get_team_sales_performance(db, sales_owners=[], target_period=target_period)
    # Build team owners
    owners = set()
    me = db.query(common_models.User).filter(common_models.User.email == username).first()
    if me:
        owners.update([(me.email or '').lower(), (me.username or '').lower()])
        if me.email and '@' in me.email:
            owners.add(me.email.split('@')[0].lower())
        reports = db.query(common_models.User).filter(common_models.User.manager_id == me.id).all()
        for r in reports:
            if r.email:
                owners.add(r.email.lower())
                if '@' in r.email:
                    owners.add(r.email.split('@')[0].lower())
            if r.username:
                owners.add(r.username.lower())
    return crud.get_team_sales_performance(db, sales_owners=list(owners), target_period=target_period)

@router.get("/analytics/industry-vertical-solution")
def get_industry_vertical_solution_analysis(db: Session = Depends(get_db), payload: dict = Depends(get_jwt_payload)):
    """Get AI-powered analysis of Industry, Vertical, and Solution performance"""
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    if is_admin:
        return service.SalesService.analyze_industry_vertical_solution(db, sales_person=None)
    # Non-admins: team scope
    owners = set()
    me = db.query(common_models.User).filter(common_models.User.email == username).first()
    if me:
        owners.update([(me.email or '').lower(), (me.username or '').lower()])
        if me.email and '@' in me.email:
            owners.add(me.email.split('@')[0].lower())
        reports = db.query(common_models.User).filter(common_models.User.manager_id == me.id).all()
        for r in reports:
            if r.email:
                owners.add(r.email.lower())
                if '@' in r.email:
                    owners.add(r.email.split('@')[0].lower())
            if r.username:
                owners.add(r.username.lower())
    return service.SalesService.analyze_industry_vertical_solution(db, sales_person=list(owners))

# Sales Target endpoints

@router.put("/targets/{target_id}", response_model=schemas.SalesTarget)
def update_sales_target(target_id: int, target: schemas.SalesTargetUpdate, db: Session = Depends(get_db)):
    """Update sales target"""
    db_target = crud.update_sales_target(db, target_id=target_id, target=target)
    if db_target is None:
        raise HTTPException(status_code=404, detail="Sales target not found")
    return db_target

@router.get("/targets/", response_model=List[schemas.SalesTarget])
def get_sales_targets(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), payload: dict = Depends(get_jwt_payload)):
    """Get all sales targets"""
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    q = db.query(crud.models.SalesTarget)
    if not is_admin:
        q = q.filter(crud.models.SalesTarget.sales_person == username)
    return q.offset(skip).limit(limit).all()

# Lead Source endpoints
@router.post("/lead-sources/", response_model=schemas.LeadSource)
def create_lead_source(source: schemas.LeadSourceCreate, db: Session = Depends(get_db)):
    """Create a new lead source"""
    return crud.create_lead_source(db=db, source=source)

@router.get("/lead-sources/", response_model=List[schemas.LeadSource])
def get_lead_sources(active_only: bool = True, db: Session = Depends(get_db)):
    """Get all lead sources"""
    return crud.get_lead_sources(db, active_only=active_only)

@router.put("/lead-sources/{source_name}/update-metrics")
def update_lead_source_metrics(source_name: str, db: Session = Depends(get_db)):
    """Update lead source metrics based on current opportunities"""
    source = crud.update_lead_source_metrics(db, source_name)
    if source is None:
        raise HTTPException(status_code=404, detail="Lead source not found")
    return {"message": f"Metrics updated for lead source: {source_name}"}

# Dashboard endpoint
@router.get("/dashboard/")
def get_sales_dashboard(
    sales_person: Optional[str] = Query(None, description="Filter by sales person"),
    db: Session = Depends(get_db),
    payload: dict = Depends(get_jwt_payload)
):
    """Get comprehensive sales dashboard data"""
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    effective_person = sales_person if is_admin else username
    # Build owners for non-admin (self + direct reports)
    owners: Optional[List[str]] = None
    if not is_admin:
        owners_set = set()
        me = db.query(common_models.User).filter(common_models.User.email == username).first()
        if me:
            owners_set.update([(me.email or '').lower(), (me.username or '').lower()])
            if me.email and '@' in me.email:
                owners_set.add(me.email.split('@')[0].lower())
            reports = db.query(common_models.User).filter(common_models.User.manager_id == me.id).all()
            for r in reports:
                if r.email:
                    owners_set.add(r.email.lower())
                    if '@' in r.email:
                        owners_set.add(r.email.split('@')[0].lower())
                if r.username:
                    owners_set.add(r.username.lower())
        owners = list(owners_set)
    # Get pipeline analytics
    pipeline_analytics = crud.get_sales_pipeline_analytics(db, sales_person=effective_person if is_admin else None, sales_owners=owners)
    
    # Get recent opportunities
    recent_opportunities = crud.get_opportunities(db, limit=10, sales_owner=None if is_admin else None, sales_owners=owners or None)
    
    # Get upcoming activities (team for managers)
    if is_admin:
        upcoming_activities = crud.get_upcoming_activities(db, sales_person=effective_person)
    else:
        upcoming_activities = crud.get_upcoming_activities_for_owners(db, owners or [])
    
    # Get lead sources performance
    lead_sources = crud.get_lead_sources(db)
    
    return {
        "pipeline_analytics": pipeline_analytics,
        "recent_opportunities": recent_opportunities,
        "upcoming_activities": upcoming_activities,
        "lead_sources": lead_sources,
        "total_opportunities": len(recent_opportunities),
        "pending_follow_ups": len(upcoming_activities)
    }

# Background task for auto-conversion
async def handle_opportunity_won(db: Session, opportunity_id: int):
    """
    Background task to handle automatic conversion when opportunity is won
    """
    try:
        opportunity = crud.get_opportunity(db, opportunity_id)
        if opportunity and opportunity.stage == "Won":
            # Auto-convert with default project manager
            # In a real system, you might have business rules to determine the PM
            default_pm = "System Admin"  # This could be configurable
            
            result = crud.convert_opportunity_to_project(
                db=db,
                opportunity_id=opportunity_id,
                converted_by="System Auto-Conversion",
                project_manager=default_pm,
                notes="Automatically converted when opportunity marked as Won"
            )
            
            print(f"Auto-converted opportunity {opportunity.opportunity_id} to project {result['project'].project_id}")
            
    except Exception as e:
        print(f"Error in auto-conversion: {str(e)}")

# Bulk operations
@router.post("/opportunities/bulk-import/", dependencies=[Depends(require_permissions('sales:import'))])
def bulk_import_opportunities(opportunities: List[schemas.OpportunityCreate], db: Session = Depends(get_db), payload: dict = Depends(get_jwt_payload)):
    """Bulk import opportunities from CSV or other sources"""
    created_opportunities = []
    errors = []
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    
    for opportunity in opportunities:
        try:
            # Check if opportunity_id already exists
            existing = crud.get_opportunity_by_code(db, opportunity.opportunity_id)
            if existing:
                errors.append(f"Opportunity {opportunity.opportunity_id} already exists")
                continue
            # Force ownership for non-admins
            if not is_admin:
                opp_dict = opportunity.model_dump()
                opp_dict["sales_owner"] = username
                opportunity = schemas.OpportunityCreate(**opp_dict)
            created_opp = crud.create_opportunity(db=db, opportunity=opportunity)
            created_opportunities.append(created_opp)
        except Exception as e:
            errors.append(f"Error creating opportunity {opportunity.opportunity_id}: {str(e)}")
    
    return {
        "created_count": len(created_opportunities),
        "error_count": len(errors),
        "created_opportunities": created_opportunities,
        "errors": errors
    }

@router.get("/reports/sales-funnel/", dependencies=[Depends(require_permissions('sales:export'))])
def get_sales_funnel_report(
    date_from: Optional[date] = Query(None),
    date_to: Optional[date] = Query(None),
    db: Session = Depends(get_db),
    payload: dict = Depends(get_jwt_payload)
):
    """Generate sales funnel report showing conversion rates at each stage"""
    query = db.query(crud.models.Opportunity)
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    username = payload.get("sub")
    is_admin = role == "admin" or (isinstance(perms, list) and "*" in perms)
    if not is_admin:
        query = query.filter(crud.models.Opportunity.sales_owner == username)
    
    if date_from:
        query = query.filter(crud.models.Opportunity.created_at >= date_from)
    if date_to:
        query = query.filter(crud.models.Opportunity.created_at <= date_to)
    
    opportunities = query.all()
    
    funnel_data = {}
    stages = ["Lead", "Qualified", "Proposal", "Negotiation", "Won", "Lost"]
    
    for i, stage in enumerate(stages):
        stage_count = len([opp for opp in opportunities if opp.stage == stage])
        stage_value = sum(opp.estimated_value for opp in opportunities if opp.stage == stage)
        
        # Calculate conversion rate from previous stage
        if i > 0:
            prev_stage_count = funnel_data[stages[i-1]]["count"]
            conversion_rate = (stage_count / prev_stage_count * 100) if prev_stage_count > 0 else 0
        else:
            conversion_rate = 100  # Lead stage is 100%
        
        funnel_data[stage] = {
            "count": stage_count,
            "value": stage_value,
            "conversion_rate": conversion_rate
        }
    
    return {
        "funnel_data": funnel_data,
        "total_opportunities": len(opportunities),
        "date_range": {
            "from": date_from,
            "to": date_to
        }
    }

# Admin endpoints for lookup value management
@router.get("/admin/lookup/", response_model=List[schemas.LookupValue], dependencies=[Depends(require_admin)])
def get_all_lookup_values_admin(db: Session = Depends(get_db)):
    """Admin endpoint: Get all lookup values with all details including IDs"""
    try:
        # Get all lookup values across all categories
        all_values = crud.get_all_lookup_values(db)
        return all_values
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching lookup values: {str(e)}")

@router.post("/admin/lookup/", response_model=schemas.LookupValue, dependencies=[Depends(require_admin)])
def create_lookup_value(lookup: schemas.LookupValueCreate, db: Session = Depends(get_db)):
    """Admin endpoint: Create a new lookup value"""
    # Check if value already exists in the category
    existing = crud.get_lookup_value_by_category_and_value(db, lookup.category, lookup.value)
    if existing:
        raise HTTPException(
            status_code=400, 
            detail=f"Value '{lookup.value}' already exists in category '{lookup.category}'"
        )
    
    return crud.create_lookup_value(db=db, lookup=lookup)

@router.get("/admin/lookup/export", dependencies=[Depends(require_admin)])
def export_lookup_admin(db: Session = Depends(get_db)):
    """Admin endpoint: Export lookup values with IDs for administrative purposes"""
    try:
        # Get all lookup values organized by category
        all_lookup_categories = crud.get_all_categories(db)
        
        # Create Excel file with all lookup data including IDs
        output = io.BytesIO()
        
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            for category_tuple in all_lookup_categories:
                category = category_tuple[0]
                values = crud.get_lookup_values_by_category(db, category, active_only=False)
                
                if values:
                    data = [
                        {
                            'id': v.id,
                            'category': v.category,
                            'value': v.value,
                            'display_name': v.display_name,
                            'description': v.description or '',
                            'sort_order': v.sort_order,
                            'is_active': v.is_active,
                            'created_at': v.created_at.strftime('%Y-%m-%d %H:%M:%S') if v.created_at else '',
                            'updated_at': v.updated_at.strftime('%Y-%m-%d %H:%M:%S') if v.updated_at else ''
                        }
                        for v in values
                    ]
                    
                    df = pd.DataFrame(data)
                    sheet_name = f'Admin_{category.title()}'
                    if len(sheet_name) > 31:
                        sheet_name = sheet_name[:31]
                    df.to_excel(writer, index=False, sheet_name=sheet_name)
            
            # Instructions for admin
            admin_instructions = [
                ['ADMIN LOOKUP MANAGEMENT', '', ''],
                ['', '', ''],
                ['This export includes IDs for admin purposes only', '', ''],
                ['', '', ''],
                ['To modify lookup values:', '', ''],
                ['1. Use the API endpoints (recommended)', '', ''],
                ['2. Or edit database directly with IDs', '', ''],
                ['', '', ''],
                ['WARNING:', '', ''],
                ['- Changing IDs can break data integrity', '', ''],
                ['- Always backup before bulk changes', '', ''],
                ['- Test changes in staging first', '', ''],
                ['', '', ''],
                ['API Endpoints:', '', ''],
                ['POST /sales/admin/lookup/ - Create new value', '', ''],
                ['PUT /sales/admin/lookup/{id} - Update value', '', ''],
                ['DELETE /sales/admin/lookup/{id} - Delete value', '', ''],
            ]
            
            df_instructions = pd.DataFrame(admin_instructions)
            df_instructions.to_excel(writer, index=False, sheet_name='ADMIN_README', header=False)
        
        output.seek(0)
        
        return Response(
            content=output.getvalue(),
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f"attachment; filename=admin_lookup_values_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"}
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error exporting admin lookup data: {str(e)}")

@router.put("/admin/lookup/{lookup_id}", response_model=schemas.LookupValue, dependencies=[Depends(require_admin)])
def update_lookup_value(lookup_id: int, lookup: schemas.LookupValueUpdate, db: Session = Depends(get_db)):
    """Admin endpoint: Update a lookup value"""
    db_lookup = crud.get_lookup_value(db, lookup_id=lookup_id)
    if db_lookup is None:
        raise HTTPException(status_code=404, detail="Lookup value not found")
    
    # Check if new value conflicts with existing values in same category
    if lookup.value and lookup.value != db_lookup.value:
        existing = crud.get_lookup_value_by_category_and_value(db, db_lookup.category, lookup.value)
        if existing and existing.id != lookup_id:
            raise HTTPException(
                status_code=400, 
                detail=f"Value '{lookup.value}' already exists in category '{db_lookup.category}'"
            )
    
    return crud.update_lookup_value(db=db, lookup_id=lookup_id, lookup=lookup)

@router.delete("/admin/lookup/{lookup_id}", dependencies=[Depends(require_admin)])
def delete_lookup_value(lookup_id: int, db: Session = Depends(get_db)):
    """Admin endpoint: Delete a lookup value"""
    db_lookup = crud.get_lookup_value(db, lookup_id=lookup_id)
    if db_lookup is None:
        raise HTTPException(status_code=404, detail="Lookup value not found")
    
    # Instead of hard delete, mark as inactive to preserve data integrity
    return crud.update_lookup_value(
        db=db, 
        lookup_id=lookup_id, 
        lookup=schemas.LookupValueUpdate(is_active=False)
    )

@router.post("/admin/lookup/bulk-create/", dependencies=[Depends(require_admin)])
def bulk_create_lookup_values(lookups: List[schemas.LookupValueCreate], db: Session = Depends(get_db)):
    """Admin endpoint: Bulk create lookup values"""
    created_values = []
    errors = []
    
    for lookup in lookups:
        try:
            # Check if value already exists in the category
            existing = crud.get_lookup_value_by_category_and_value(db, lookup.category, lookup.value)
            if existing:
                errors.append(f"Value '{lookup.value}' already exists in category '{lookup.category}'")
                continue
                
            created_value = crud.create_lookup_value(db=db, lookup=lookup)
            created_values.append(created_value)
            
        except Exception as e:
            errors.append(f"Error creating {lookup.category}:{lookup.value} - {str(e)}")
    
    return {
        "created_count": len(created_values),
        "error_count": len(errors),
        "created_values": created_values,
        "errors": errors
    }
