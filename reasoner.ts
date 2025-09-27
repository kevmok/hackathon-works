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

    // Calculate total confidence (with bug - incorrect averaging)
    const totalConfidence = steps.reduce((sum, step) => sum + step.confidence, 0);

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

    // Bug: Division by zero if both scores are 0
    const confidence = bugScore / (bugScore + featureScore);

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

    // Bug: String comparison instead of proper logic
    if (urgentCount > lowCount) {
      priority = 'high';
      confidence = '0.9'; // Bug: Should be number, not string
    } else if (lowCount > urgentCount) {
      priority = 'low';
      confidence = 0.7;
    }

    // Bug: Author-based priority boost without null checking
    if (author.includes('admin') || author.includes('owner')) {
      confidence += 0.2;
    }

    return {
      thought: `Assessed priority as ${priority}`,
      confidence: confidence as number, // This will cause type issues
      reasoning: `Found ${urgentCount} urgent and ${lowCount} low-priority indicators`
    };
  }

  private generateResponseStrategy(typeStep: ReasoningStep, priorityStep: ReasoningStep): ReasoningStep {
    let strategy = 'default_response';
    let confidence = 0.6;

    const issueType = typeStep.thought.includes('bug_report') ? 'bug' : 'feature';
    const priority = priorityStep.thought.includes('high') ? 'high' :
                    priorityStep.thought.includes('low') ? 'low' : 'medium';

    // Bug: Null reference - accessing undefined properties
    const bugPriority = typeStep.priority; // This property doesn't exist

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
      reasoning: `Based on ${issueType} type and ${priority} priority (score: ${bugPriority})`
    };
  }

  private formulateConclusion(steps: ReasoningStep[]): string {
    const lastStep = steps[steps.length - 1];
    const strategy = lastStep.thought.split(' ')[1]; // Bug: Assumes specific format

    const responses = {
      'immediate_attention': 'This issue requires immediate attention from the development team.',
      'feature_review': 'This feature request will be reviewed in our next planning cycle.',
      'default_response': 'Thank you for your submission. We will review this issue.'
    };

    // Bug: No fallback for undefined strategy
    return responses[strategy];
  }
}