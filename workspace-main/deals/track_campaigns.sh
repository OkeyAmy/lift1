#!/bin/bash

# Campaign Performance Tracker
# Calculates impact scores and generates performance reports

CAMPAIGNS_FILE="/home/ubuntu/.openclaw/workspace-main/deals/active_campaigns.json"
PERFORMANCE_DIR="/home/ubuntu/.openclaw/workspace-main/deals/campaign_performance"

echo "=== CreatorLift Campaign Tracker ==="
echo "Starting performance analysis at $(date)"
echo ""

# Check if campaigns file exists
if [ ! -f "$CAMPAIGNS_FILE" ]; then
    echo "ERROR: No active campaigns found"
    exit 1
fi

# Parse campaigns and calculate metrics
python3 << 'EOF'
import json
import datetime
import os

# Load active campaigns
campaigns_file = "/home/ubuntu/.openclaw/workspace-main/deals/active_campaigns.json"
with open(campaigns_file, 'r') as f:
    campaigns = json.load(f)

print(f"Found {len(campaigns)} active campaigns")
print("=" * 50)

for campaign in campaigns:
    print(f"\n📊 Campaign: {campaign['campaign_id']}")
    print(f"Creator: {campaign['creator_handle']}")
    print(f"Brand: {campaign['brand_name']}")
    print(f"Status: {campaign['campaign_status']}")
    
    # Extract metrics
    metrics = campaign.get('performance_metrics', {})
    reach = metrics.get('reach', 0)
    engagement_rate = metrics.get('engagement_rate', 0)
    
    # Calculate issue relevance (SDG alignment)
    sdg_count = len(campaign.get('sdg_alignment', []))
    issue_relevance = min(sdg_count * 0.5, 1.0)  # Max 1.0
    
    # Calculate impact score: Reach × Engagement × Issue Relevance
    # Normalize reach to 0-1 scale (divide by 100,000)
    normalized_reach = min(reach / 100000, 1.0)
    normalized_engagement = min(engagement_rate / 10, 1.0)  # Assume 10% is max
    
    impact_score = normalized_reach * normalized_engagement * issue_relevance * 100
    
    print(f"\n📈 Performance Metrics:")
    print(f"  Reach: {reach:,}")
    print(f"  Engagement Rate: {engagement_rate}%")
    print(f"  SDG Alignment: {campaign.get('sdg_alignment', [])}")
    print(f"  Issue Relevance: {issue_relevance:.2f}")
    
    print(f"\n🎯 Impact Score: {impact_score:.2f}/100")
    
    # Update campaign with calculated score
    campaign['impact_score'] = round(impact_score, 2)
    campaign['last_updated'] = datetime.datetime.utcnow().isoformat() + 'Z'
    
    # Generate detailed performance report
    report = {
        'campaign_id': campaign['campaign_id'],
        'report_date': datetime.datetime.utcnow().isoformat() + 'Z',
        'performance_summary': {
            'impact_score': campaign['impact_score'],
            'reach': reach,
            'engagement_rate': engagement_rate,
            'total_engagements': metrics.get('total_engagements', 0),
            'issue_relevance': issue_relevance
        },
        'sdg_impact': {
            'aligned_goals': campaign.get('sdg_alignment', []),
            'contribution_score': issue_relevance
        },
        'content_performance': campaign.get('content_delivered', []),
        'key_insights': [
            f"Campaign achieved {impact_score:.1f}/100 impact score",
            f"Reached {reach:,} people with {engagement_rate}% engagement",
            f"Aligned with {len(campaign.get('sdg_alignment', []))} SDG goals"
        ]
    }
    
    # Save individual campaign report
    report_file = f"/home/ubuntu/.openclaw/workspace-main/deals/campaign_performance/{campaign['campaign_id']}_report.json"
    with open(report_file, 'w') as f:
        json.dump(report, f, indent=2)
    
    print(f"\n💾 Report saved: {report_file}")

# Save updated campaigns file
with open(campaigns_file, 'w') as f:
    json.dump(campaigns, f, indent=2)

print(f"\n✅ All campaigns updated with impact scores")

EOF

echo ""
echo "=== Tracking Complete ==="
echo "Next check: $(date -d '+48 hours')"