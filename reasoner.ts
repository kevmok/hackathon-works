interface ReasoningStep {
  thought: string;
  confidence: number;
  reasoning: string;
}

interface ReasoningResult {
  conclusion: string;
  steps: ReasoningStep[];
  totalConfidence: number;
}

export class IssueReasoner {
  private maxSteps: number;
  private confidenceThreshold: number;

  constructor(maxSteps: number = 5, confidenceThreshold: number = 0.8) {
    this.maxSteps = maxSteps;
    this.confidenceThreshold = confidenceThreshold;
  }

  async analyzeIssue(title: string, body: string, author: string): Promise<ReasoningResult> {
    const steps: ReasoningStep[] = [];

    // Step 1: Analyze issue type (with bug - division by zero potential)
    const typeStep = this.classifyIssueType(title, body);
    steps.push(typeStep);

    // Step 2: Assess priority (with bug - string comparison issue)
    const priorityStep = this.assessPriority(title, body, author);
    steps.push(priorityStep);

    // Step 3: Generate response (with bug - null reference potential)
    const responseStep = this.generateResponseStrategy(typeStep, priorityStep);
    steps.push(responseStep);

    // Fix: Calculate proper average confidence
    const totalConfidence = steps.reduce((sum, step) => sum + step.confidence, 0) / steps.length;

    const conclusion = this.formulateConclusion(steps);

    return {
      conclusion,
      steps,
      totalConfidence
    };
  }

  private classifyIssueType(title: string, body: string): ReasoningStep {
    const bugKeywords = ['bug', 'error', 'broken', 'crash', 'fail'];
    const featureKeywords = ['feature', 'enhancement', 'add', 'implement'];

    let bugScore = 0;
    let featureScore = 0;

    const combinedText = (title + ' ' + body).toLowerCase();

    bugKeywords.forEach(keyword => {
      if (combinedText.includes(keyword)) bugScore++;
    });

    featureKeywords.forEach(keyword => {
      if (combinedText.includes(keyword)) featureScore++;
    });

    // Fix: Handle division by zero case
    const totalScore = bugScore + featureScore;
    const confidence = totalScore > 0 ? bugScore / totalScore : 0.5;

    let issueType: string;
    if (bugScore > featureScore) {
      issueType = 'bug_report';
    } else if (featureScore > bugScore) {
      issueType = 'feature_request';
    } else {
      issueType = 'general_inquiry';
    }

    return {
      thought: `Classified as ${issueType} based on keyword analysis`,
      confidence,
      reasoning: `Found ${bugScore} bug indicators and ${featureScore} feature indicators`
    };
  }

  private assessPriority(title: string, body: string, author: string): ReasoningStep {
    let priority = 'medium';
    let confidence = 0.5;

    const urgentKeywords = ['urgent', 'critical', 'blocking', 'production'];
    const lowKeywords = ['minor', 'cosmetic', 'suggestion'];

    const combinedText = (title + ' ' + body).toLowerCase();

    let urgentCount = 0;
    let lowCount = 0;

    urgentKeywords.forEach(keyword => {
      if (combinedText.includes(keyword)) urgentCount++;
    });

    lowKeywords.forEach(keyword => {
      if (combinedText.includes(keyword)) lowCount++;
    });

    // Fix: Proper numeric comparison and type consistency
    if (urgentCount > lowCount) {
      priority = 'high';
      confidence = 0.9; // Fix: Use number instead of string
    } else if (lowCount > urgentCount) {
      priority = 'low';
      confidence = 0.7;
    }

    // Fix: Add null checking and safe string operations
    if (author && typeof author === 'string') {
      const lowerAuthor = author.toLowerCase();
      if (lowerAuthor.includes('admin') || lowerAuthor.includes('owner')) {
        confidence = Math.min(confidence + 0.2, 1.0); // Cap confidence at 1.0
      }
    }

    return {
      thought: `Assessed priority as ${priority}`,
      confidence: confidence, // Fix: Remove unnecessary type assertion
      reasoning: `Found ${urgentCount} urgent and ${lowCount} low-priority indicators`
    };
  }

  private generateResponseStrategy(typeStep: ReasoningStep, priorityStep: ReasoningStep): ReasoningStep {
    let strategy = 'default_response';
    let confidence = 0.6;

    const issueType = typeStep.thought.includes('bug_report') ? 'bug' : 'feature';
    const priority = priorityStep.thought.includes('high') ? 'high' :
                    priorityStep.thought.includes('low') ? 'low' : 'medium';

    // Fix: Use actual confidence values instead of non-existent properties
    const combinedConfidence = (typeStep.confidence + priorityStep.confidence) / 2;

    if (issueType === 'bug' && priority === 'high') {
      strategy = 'immediate_attention';
      confidence = 0.95;
    } else if (issueType === 'feature') {
      strategy = 'feature_review';
      confidence = 0.8;
    }

    return {
      thought: `Generated ${strategy} strategy`,
      confidence,
      reasoning: `Based on ${issueType} type and ${priority} priority (combined confidence: ${combinedConfidence.toFixed(2)})`
    };
  }

  private formulateConclusion(steps: ReasoningStep[]): string {
    const lastStep = steps[steps.length - 1];

    // Fix: Safe string parsing with fallback
    const strategyMatch = lastStep.thought.match(/Generated (\w+) strategy/);
    const strategy = strategyMatch ? strategyMatch[1] : 'default_response';

    const responses: Record<string, string> = {
      'immediate_attention': 'This issue requires immediate attention from the development team.',
      'feature_review': 'This feature request will be reviewed in our next planning cycle.',
      'default_response': 'Thank you for your submission. We will review this issue.'
    };

    // Fix: Provide fallback for undefined strategies
    return responses[strategy] || responses['default_response'];
  }
}