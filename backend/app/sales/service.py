from typing import Dict, List, Optional
from datetime import datetime, date, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func
from . import models, schemas, crud
from ..core.database import get_db

class SalesService:
    """
    Business logic service for Sales & Marketing operations
    """
    
    @staticmethod
    def calculate_lead_score(opportunity: models.Opportunity) -> int:
        """
        Calculate AI-based lead scoring (0-100)
        """
        score = 0
        
        # Company size scoring
        company_size_scores = {
            "Enterprise": 40,
            "SME": 25,
            "Startup": 15
        }
        score += company_size_scores.get(opportunity.company_size, 10)
        
        # Industry scoring (tech industries score higher)
        tech_industries = ["Technology", "Software", "IT Services", "FinTech", "E-commerce"]
        if opportunity.industry in tech_industries:
            score += 20
        else:
            score += 10
        
        # Deal size scoring
        if opportunity.estimated_value >= 200000:
            score += 25
        elif opportunity.estimated_value >= 100000:
            score += 20
        elif opportunity.estimated_value >= 50000:
            score += 15
        else:
            score += 10
        
        # Source quality scoring
        source_scores = {
            "Referral": 15,
            "LinkedIn": 12,
            "Website": 10,
            "Trade Show": 8,
            "Cold Call": 5
        }
        score += source_scores.get(opportunity.source, 5)
        
        return min(score, 100)  # Cap at 100
    
    @staticmethod
    def predict_close_probability(db: Session, opportunity: models.Opportunity) -> float:
        """
        Predict close probability based on historical data and current stage
        """
        # Base probabilities by stage
        stage_probabilities = {
            "Lead": 10,
            "Qualified": 25,
            "Proposal": 50,
            "Negotiation": 75,
            "Won": 100,
            "Lost": 0
        }
        
        base_prob = stage_probabilities.get(opportunity.stage, 10)
        
        # Adjust based on lead score
        lead_score = SalesService.calculate_lead_score(opportunity)
        score_adjustment = (lead_score - 50) * 0.3  # ±15% adjustment
        
        # Adjust based on sales cycle length
        if opportunity.created_at:
            days_in_pipeline = (datetime.now().date() - opportunity.created_at.date()).days
            if days_in_pipeline > 180:  # Long sales cycle reduces probability
                score_adjustment -= 10
            elif days_in_pipeline < 30:  # Quick moving deals are promising
                score_adjustment += 5
        
        # Adjust based on activities
        activities = crud.get_activities_by_opportunity(db, opportunity.id)
        recent_activities = [a for a in activities if a.activity_date >= datetime.now() - timedelta(days=30)]
        
        if len(recent_activities) >= 3:  # High engagement
            score_adjustment += 10
        elif len(recent_activities) == 0:  # No recent activity
            score_adjustment -= 15
        
        final_probability = max(0, min(100, base_prob + score_adjustment))
        return final_probability
    
    @staticmethod
    def recommend_next_action(db: Session, opportunity: models.Opportunity) -> Dict:
        """
        AI-powered recommendation for next best action
        """
        activities = crud.get_activities_by_opportunity(db, opportunity.id)
        recent_activities = [a for a in activities if a.activity_date >= datetime.now() - timedelta(days=30)]
        
        recommendations = []
        priority = "Medium"
        
        # No recent activity
        if not recent_activities:
            recommendations.append("Schedule follow-up call - No recent activity detected")
            priority = "High"
        
        # Stage-specific recommendations
        if opportunity.stage == "Lead":
            recommendations.append("Schedule qualification call")
            recommendations.append("Send company brochure and case studies")
        elif opportunity.stage == "Qualified":
            recommendations.append("Schedule discovery meeting")
            recommendations.append("Prepare custom proposal")
        elif opportunity.stage == "Proposal":
            if not any(a.activity_type == "Proposal" for a in activities):
                recommendations.append("Send formal proposal")
            else:
                recommendations.append("Follow up on proposal feedback")
        elif opportunity.stage == "Negotiation":
            recommendations.append("Schedule negotiation call")
            recommendations.append("Prepare contract terms")
        
        # Time-based recommendations
        if opportunity.expected_close_date:
            days_to_close = (opportunity.expected_close_date - date.today()).days
            if days_to_close <= 7:
                recommendations.append("Urgent: Close date approaching - Schedule final call")
                priority = "High"
            elif days_to_close <= 30:
                recommendations.append("Medium urgency: Follow up on timeline")
                priority = "Medium"
        
        # Value-based recommendations
        if opportunity.estimated_value >= 100000:
            recommendations.append("High-value deal: Consider executive involvement")
        
        return {
            "recommendations": recommendations,
            "priority": priority,
            "lead_score": SalesService.calculate_lead_score(opportunity),
            "predicted_probability": SalesService.predict_close_probability(db, opportunity)
        }
    
    @staticmethod
    def auto_assign_sales_owner(db: Session, opportunity: models.Opportunity) -> str:
        """
        Auto-assign sales owner based on territory, industry, or workload
        """
        # This is a simplified example - in practice, you'd have more complex rules
        
        # Territory-based assignment
        territory_assignments = {
            "North": "John Smith",
            "South": "Sarah Johnson", 
            "East": "Mike Chen",
            "West": "Lisa Davis"
        }
        
        if opportunity.region in territory_assignments:
            return territory_assignments[opportunity.region]
        
        # Industry-based assignment
        industry_specialists = {
            "Technology": "John Smith",
            "Healthcare": "Sarah Johnson",
            "Finance": "Mike Chen",
            "Manufacturing": "Lisa Davis"
        }
        
        if opportunity.industry in industry_specialists:
            return industry_specialists[opportunity.industry]
        
        # Default assignment based on current workload
        # In practice, you'd query the database for current workloads
        return "John Smith"  # Default
    
    @staticmethod
    def generate_proposal_content(opportunity: models.Opportunity) -> Dict:
        """
        Generate AI-powered proposal content based on opportunity details
        """
        # This is a template-based approach - in practice, you might use AI/ML
        
        executive_summary = f"""
        We are pleased to present this proposal for {opportunity.project_title} for {opportunity.client_name}.
        
        Based on our understanding of your requirements, we propose a comprehensive solution
        that will deliver {opportunity.description or 'your business objectives'}.
        
        Our estimated investment for this project is ${opportunity.estimated_value:,.2f}.
        """
        
        scope_of_work = f"""
        Project: {opportunity.project_title}
        
        Deliverables:
        - Requirements analysis and documentation
        - System design and architecture
        - Development and implementation
        - Testing and quality assurance
        - Deployment and go-live support
        - Post-implementation support
        
        Timeline: {opportunity.estimated_hours or 'TBD'} hours over {12} weeks
        """
        
        investment_summary = f"""
        Total Project Investment: ${opportunity.estimated_value:,.2f}
        
        Payment Terms:
        - 30% upon contract signing
        - 40% upon milestone completion
        - 30% upon project delivery
        
        This proposal is valid for 30 days from the date of submission.
        """
        
        return {
            "executive_summary": executive_summary,
            "scope_of_work": scope_of_work,
            "investment_summary": investment_summary,
            "proposed_timeline_weeks": 12,
            "payment_terms": "30/40/30 milestone-based",
            "validity_days": 30
        }
    
    @staticmethod
    def forecast_revenue(db: Session, months_ahead: int = 12) -> Dict:
        """
        Generate revenue forecast based on pipeline and historical data
        """
        opportunities = crud.get_opportunities(db, limit=1000)
        
        # Group opportunities by expected close month
        monthly_forecast = {}
        
        for i in range(months_ahead):
            forecast_month = date.today() + timedelta(days=i*30)
            month_key = forecast_month.strftime("%Y-%m")
            
            # Find opportunities expected to close this month
            month_opportunities = [
                opp for opp in opportunities 
                if opp.expected_close_date and 
                opp.expected_close_date.strftime("%Y-%m") == month_key and
                opp.stage not in ["Won", "Lost"]
            ]
            
            # Calculate weighted revenue (probability-adjusted)
            total_pipeline = sum(opp.estimated_value for opp in month_opportunities)
            weighted_revenue = sum(
                opp.estimated_value * (opp.probability / 100) 
                for opp in month_opportunities
            )
            
            monthly_forecast[month_key] = {
                "opportunities_count": len(month_opportunities),
                "total_pipeline_value": total_pipeline,
                "weighted_forecast": weighted_revenue,
                "confidence_level": "Medium" if len(month_opportunities) > 0 else "Low"
            }
        
        # Calculate totals
        total_pipeline = sum(month["total_pipeline_value"] for month in monthly_forecast.values())
        total_weighted = sum(month["weighted_forecast"] for month in monthly_forecast.values())
        
        return {
            "monthly_forecast": monthly_forecast,
            "total_pipeline_value": total_pipeline,
            "total_weighted_forecast": total_weighted,
            "forecast_period_months": months_ahead,
            "generated_at": datetime.now().isoformat()
        }
    
    @staticmethod
    def analyze_win_loss(db: Session, period_months: int = 12) -> Dict:
        """
        Analyze win/loss patterns to improve sales process
        """
        # Get closed opportunities from the period
        start_date = date.today() - timedelta(days=period_months * 30)
        
        opportunities = db.query(models.Opportunity).filter(
            models.Opportunity.created_at >= start_date,
            models.Opportunity.stage.in_(["Won", "Lost"])
        ).all()
        
        won_opps = [opp for opp in opportunities if opp.stage == "Won"]
        lost_opps = [opp for opp in opportunities if opp.stage == "Lost"]
        
        # Analyze common characteristics of won deals
        won_analysis = {
            "total_count": len(won_opps),
            "total_value": sum(opp.estimated_value for opp in won_opps),
            "avg_deal_size": sum(opp.estimated_value for opp in won_opps) / len(won_opps) if won_opps else 0,
            "common_sources": {},
            "common_industries": {},
            "avg_sales_cycle": 0
        }
        
        # Analyze lost deals
        lost_analysis = {
            "total_count": len(lost_opps),
            "total_value": sum(opp.estimated_value for opp in lost_opps),
            "common_reasons": {},
            "common_competitors": {},
            "avg_sales_cycle": 0
        }
        
        # Calculate common patterns
        for opp in won_opps:
            # Sources
            won_analysis["common_sources"][opp.source] = won_analysis["common_sources"].get(opp.source, 0) + 1
            # Industries
            if opp.industry:
                won_analysis["common_industries"][opp.industry] = won_analysis["common_industries"].get(opp.industry, 0) + 1
        
        for opp in lost_opps:
            # Lost reasons
            if opp.reason_lost:
                lost_analysis["common_reasons"][opp.reason_lost] = lost_analysis["common_reasons"].get(opp.reason_lost, 0) + 1
            # Competitors
            if opp.competitor:
                lost_analysis["common_competitors"][opp.competitor] = lost_analysis["common_competitors"].get(opp.competitor, 0) + 1

        return {
            "won_analysis": won_analysis,
            "lost_analysis": lost_analysis,
            "overall_win_rate": len(won_opps) / len(opportunities) * 100 if opportunities else 0,
            "period_analyzed_months": period_months,
            "recommendations": SalesService._generate_win_loss_recommendations(won_analysis, lost_analysis)
        }

    @staticmethod
    def analyze_industry_vertical_solution(db: Session, sales_person: Optional[object] = None) -> Dict:
        """
        AI-powered analysis of Industry, Vertical, and Solution performance
        """
        # Get opportunities scoped by sales_person if provided
        q = db.query(models.Opportunity)
        if sales_person:
            # Support a single person string or a list of owners (email/username/local-parts)
            owner_keys = set()
            if isinstance(sales_person, list):
                for so in sales_person:
                    if not so:
                        continue
                    lower = so.lower()
                    owner_keys.add(lower)
                    if '@' in lower:
                        owner_keys.add(lower.split('@')[0])
            elif isinstance(sales_person, str):
                lower = sales_person.lower()
                owner_keys.add(lower)
                if '@' in lower:
                    owner_keys.add(lower.split('@')[0])
            if owner_keys:
                q = q.filter(func.lower(models.Opportunity.sales_owner).in_(list(owner_keys)))
        opportunities = q.all()
        won_opportunities = [opp for opp in opportunities if opp.stage == "Won"]
        
        # Industry Analysis
        industry_stats = {}
        for opp in opportunities:
            if opp.industry:
                if opp.industry not in industry_stats:
                    industry_stats[opp.industry] = {
                        "total_opportunities": 0,
                        "won_opportunities": 0,
                        "total_value": 0,
                        "won_value": 0,
                        "avg_deal_size": 0,
                        "win_rate": 0,
                        "solutions": {},
                        "verticals": {}
                    }
                
                industry_stats[opp.industry]["total_opportunities"] += 1
                industry_stats[opp.industry]["total_value"] += opp.estimated_value
                
                if opp.stage == "Won":
                    industry_stats[opp.industry]["won_opportunities"] += 1
                    industry_stats[opp.industry]["won_value"] += opp.estimated_value
                
                # Track solutions per industry
                if opp.solution:
                    if opp.solution not in industry_stats[opp.industry]["solutions"]:
                        industry_stats[opp.industry]["solutions"][opp.solution] = 0
                    industry_stats[opp.industry]["solutions"][opp.solution] += 1
                
                # Track verticals per industry
                if opp.vertical:
                    if opp.vertical not in industry_stats[opp.industry]["verticals"]:
                        industry_stats[opp.industry]["verticals"][opp.vertical] = 0
                    industry_stats[opp.industry]["verticals"][opp.vertical] += 1
        
        # Calculate derived metrics for industries
        for industry in industry_stats:
            stats = industry_stats[industry]
            if stats["total_opportunities"] > 0:
                stats["win_rate"] = (stats["won_opportunities"] / stats["total_opportunities"]) * 100
                stats["avg_deal_size"] = stats["total_value"] / stats["total_opportunities"]
        
        # Vertical Analysis
        vertical_stats = {}
        for opp in opportunities:
            if opp.vertical:
                if opp.vertical not in vertical_stats:
                    vertical_stats[opp.vertical] = {
                        "total_opportunities": 0,
                        "won_opportunities": 0,
                        "total_value": 0,
                        "won_value": 0,
                        "avg_deal_size": 0,
                        "win_rate": 0,
                        "solutions": {},
                        "industries": {}
                    }
                
                vertical_stats[opp.vertical]["total_opportunities"] += 1
                vertical_stats[opp.vertical]["total_value"] += opp.estimated_value
                
                if opp.stage == "Won":
                    vertical_stats[opp.vertical]["won_opportunities"] += 1
                    vertical_stats[opp.vertical]["won_value"] += opp.estimated_value
                
                # Track solutions per vertical
                if opp.solution:
                    if opp.solution not in vertical_stats[opp.vertical]["solutions"]:
                        vertical_stats[opp.vertical]["solutions"][opp.solution] = 0
                    vertical_stats[opp.vertical]["solutions"][opp.solution] += 1
                
                # Track industries per vertical
                if opp.industry:
                    if opp.industry not in vertical_stats[opp.vertical]["industries"]:
                        vertical_stats[opp.vertical]["industries"][opp.industry] = 0
                    vertical_stats[opp.vertical]["industries"][opp.industry] += 1
        
        # Calculate derived metrics for verticals
        for vertical in vertical_stats:
            stats = vertical_stats[vertical]
            if stats["total_opportunities"] > 0:
                stats["win_rate"] = (stats["won_opportunities"] / stats["total_opportunities"]) * 100
                stats["avg_deal_size"] = stats["total_value"] / stats["total_opportunities"]
        
        # Solution Analysis
        solution_stats = {}
        for opp in opportunities:
            if opp.solution:
                if opp.solution not in solution_stats:
                    solution_stats[opp.solution] = {
                        "total_opportunities": 0,
                        "won_opportunities": 0,
                        "total_value": 0,
                        "won_value": 0,
                        "avg_deal_size": 0,
                        "win_rate": 0,
                        "industries": {},
                        "verticals": {}
                    }
                
                solution_stats[opp.solution]["total_opportunities"] += 1
                solution_stats[opp.solution]["total_value"] += opp.estimated_value
                
                if opp.stage == "Won":
                    solution_stats[opp.solution]["won_opportunities"] += 1
                    solution_stats[opp.solution]["won_value"] += opp.estimated_value
                
                # Track industries per solution
                if opp.industry:
                    if opp.industry not in solution_stats[opp.solution]["industries"]:
                        solution_stats[opp.solution]["industries"][opp.industry] = 0
                    solution_stats[opp.solution]["industries"][opp.industry] += 1
                
                # Track verticals per solution
                if opp.vertical:
                    if opp.vertical not in solution_stats[opp.solution]["verticals"]:
                        solution_stats[opp.solution]["verticals"][opp.vertical] = 0
                    solution_stats[opp.solution]["verticals"][opp.vertical] += 1
        
        # Calculate derived metrics for solutions
        for solution in solution_stats:
            stats = solution_stats[solution]
            if stats["total_opportunities"] > 0:
                stats["win_rate"] = (stats["won_opportunities"] / stats["total_opportunities"]) * 100
                stats["avg_deal_size"] = stats["total_value"] / stats["total_opportunities"]
        
        # Generate AI insights
        insights = []
        
        # Best performing industry
        if industry_stats:
            best_industry = max(industry_stats.items(), key=lambda x: x[1]["win_rate"])
            insights.append(f"🏆 Best Industry: {best_industry[0]} with {best_industry[1]['win_rate']:.1f}% win rate")
        
        # Best performing vertical
        if vertical_stats:
            best_vertical = max(vertical_stats.items(), key=lambda x: x[1]["win_rate"])
            insights.append(f"📈 Best Vertical: {best_vertical[0]} with {best_vertical[1]['win_rate']:.1f}% win rate")
        
        # Best performing solution
        if solution_stats:
            best_solution = max(solution_stats.items(), key=lambda x: x[1]["win_rate"])
            insights.append(f"💡 Best Solution: {best_solution[0]} with {best_solution[1]['win_rate']:.1f}% win rate")
        
        # Highest value opportunities
        if industry_stats:
            highest_value_industry = max(industry_stats.items(), key=lambda x: x[1]["avg_deal_size"])
            insights.append(f"💰 Highest Value Industry: {highest_value_industry[0]} with avg deal size ₹{highest_value_industry[1]['avg_deal_size']:,.0f}")
        
        return {
            "industry_stats": industry_stats,
            "vertical_stats": vertical_stats,
            "solution_stats": solution_stats,
            "ai_insights": insights,
            "total_opportunities": len(opportunities),
            "won_opportunities": len(won_opportunities)
        }
    
    @staticmethod
    def _generate_win_loss_recommendations(won_analysis: Dict, lost_analysis: Dict) -> List[str]:
        """Generate recommendations based on win/loss analysis"""
        recommendations = []
        
        # Source recommendations
        if won_analysis["common_sources"]:
            top_source = max(won_analysis["common_sources"], key=won_analysis["common_sources"].get)
            recommendations.append(f"Focus more on {top_source} as it's your best converting source")
        
        # Lost deal recommendations
        if lost_analysis["common_reasons"]:
            top_reason = max(lost_analysis["common_reasons"], key=lost_analysis["common_reasons"].get)
            recommendations.append(f"Address pricing/positioning - main loss reason: {top_reason}")
        
        # Competitive recommendations
        if lost_analysis["common_competitors"]:
            top_competitor = max(lost_analysis["common_competitors"], key=lost_analysis["common_competitors"].get)
            recommendations.append(f"Develop competitive strategy against {top_competitor}")
        
        return recommendations
