import type { LogEvent } from "@/types";

interface LogAnalysis {
  totalEvents: number;
  eventTypes: { [key: string]: number };
  severityLevels: { [key: string]: number };
  categories: { [key: string]: number };
  recentActivity: string[];
  riskAssessment: string;
  recommendations: string[];
}

export async function summarizeLogs(logs: LogEvent[]): Promise<string> {
  if (!logs || logs.length === 0) {
    return "No log events available for analysis.";
  }

  try {
    // Analyze the logs
    const analysis = analyzeLogs(logs);
    
    // Generate insights based on the analysis
    const insights = generateInsights(analysis);
    
    return insights;
  } catch (error) {
    console.error("Error in summarizeLogs:", error);
    return "Unable to analyze logs at this time. Please try again later.";
  }
}

function analyzeLogs(logs: LogEvent[]): LogAnalysis {
  const analysis: LogAnalysis = {
    totalEvents: logs.length,
    eventTypes: {},
    severityLevels: {},
    categories: {},
    recentActivity: [],
    riskAssessment: "",
    recommendations: []
  };

  // Analyze each log event
  logs.forEach((log) => {
    // Count event types
    const eventType = log.type || 'UNKNOWN';
    analysis.eventTypes[eventType] = (analysis.eventTypes[eventType] || 0) + 1;

    // Count severity levels (if available)
    if (log.data?.level) {
      const level = log.data.level;
      analysis.severityLevels[level] = (analysis.severityLevels[level] || 0) + 1;
    }

    // Count categories (if available)
    if (log.data?.category) {
      const category = log.data.category;
      analysis.categories[category] = (analysis.categories[category] || 0) + 1;
    }

    // Collect recent activity messages
    if (log.data?.message) {
      analysis.recentActivity.push(log.data.message);
    }
  });

  // Generate risk assessment
  analysis.riskAssessment = generateRiskAssessment(analysis);
  
  // Generate recommendations
  analysis.recommendations = generateRecommendations(analysis);

  return analysis;
}

function generateRiskAssessment(analysis: LogAnalysis): string {
  const { severityLevels } = analysis;
  
  // Calculate risk score based on severity levels
  let riskScore = 0;
  const criticalCount = severityLevels['CRITICAL'] || 0;
  const errorCount = severityLevels['ERROR'] || 0;
  const warningCount = severityLevels['WARNING'] || 0;
  
  riskScore = (criticalCount * 3) + (errorCount * 2) + warningCount;
  
  if (riskScore === 0) {
    return "🟢 Low Risk - System operating normally with no critical issues detected.";
  } else if (riskScore <= 2) {
    return "🟡 Moderate Risk - Some warnings detected, but no critical issues.";
  } else if (riskScore <= 5) {
    return "🟠 Elevated Risk - Multiple errors detected, attention required.";
  } else {
    return "🔴 High Risk - Critical issues detected, immediate action required.";
  }
}

function generateRecommendations(analysis: LogAnalysis): string[] {
  const recommendations: string[] = [];
  const { severityLevels, eventTypes, categories } = analysis;

  // Check for critical issues
  if (severityLevels['CRITICAL'] > 0) {
    recommendations.push("🚨 Investigate critical issues immediately");
  }

  // Check for high error count
  if (severityLevels['ERROR'] > 3) {
    recommendations.push("⚠️ Review error patterns and implement fixes");
  }

  // Check for trading-related issues
  if (categories['TRADE'] && eventTypes['TRADE_SIGNAL_EVENT'] > 5) {
    recommendations.push("📊 Monitor trading signals for unusual patterns");
  }

  // Check for risk management issues
  if (categories['RISK'] && severityLevels['WARNING'] > 2) {
    recommendations.push("🛡️ Review risk management settings");
  }

  // Check for system health
  if (categories['SYSTEM'] && severityLevels['ERROR'] > 0) {
    recommendations.push("🔧 Check system connectivity and performance");
  }

  // If no specific issues, provide general recommendations
  if (recommendations.length === 0) {
    recommendations.push("✅ System appears healthy - continue monitoring");
    recommendations.push("📈 Consider reviewing performance metrics");
  }

  return recommendations;
}

function generateInsights(analysis: LogAnalysis): string {
  const { totalEvents, riskAssessment, recommendations } = analysis;
  
  let insight = `📊 **Log Analysis Summary**\n\n`;
  insight += `**Total Events Analyzed:** ${totalEvents}\n\n`;
  insight += `**Risk Assessment:** ${riskAssessment}\n\n`;
  
  // Add event type breakdown if available
  if (Object.keys(analysis.eventTypes).length > 0) {
    insight += `**Event Types:**\n`;
    Object.entries(analysis.eventTypes).forEach(([type, count]) => {
      insight += `  • ${type}: ${count}\n`;
    });
    insight += `\n`;
  }

  // Add severity breakdown if available
  if (Object.keys(analysis.severityLevels).length > 0) {
    insight += `**Severity Levels:**\n`;
    Object.entries(analysis.severityLevels).forEach(([level, count]) => {
      const emoji = level === 'CRITICAL' ? '🔴' : level === 'ERROR' ? '🟠' : level === 'WARNING' ? '🟡' : '🟢';
      insight += `  • ${emoji} ${level}: ${count}\n`;
    });
    insight += `\n`;
  }

  // Add recommendations
  insight += `**Recommendations:**\n`;
  recommendations.forEach((rec, index) => {
    insight += `  ${index + 1}. ${rec}\n`;
  });

  // Add recent activity summary
  if (analysis.recentActivity.length > 0) {
    const recentCount = Math.min(3, analysis.recentActivity.length);
    insight += `\n**Recent Activity:**\n`;
    analysis.recentActivity.slice(0, recentCount).forEach((activity) => {
      insight += `  • ${activity.substring(0, 80)}${activity.length > 80 ? '...' : ''}\n`;
    });
  }

  return insight;
}
