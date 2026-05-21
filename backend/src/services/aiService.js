import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

const SYSTEM_PROMPT = `You are an expert technical recruiter, career coach, and resume writer with 15+ years of experience at top tech companies. You provide detailed, actionable, and realistic interview preparation strategies.`;

export const generateInterviewReport = async (resumeText, jobDescription) => {
  try {
    const prompt = `${SYSTEM_PROMPT}

Analyze the following resume against the job description. Provide a comprehensive interview preparation report.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Return a JSON object with this exact structure:
{
  "title": "AI-generated job title based on JD",
  "matchScore": number between 0-100,
  "skillGaps": [
    { "skill": "Skill name", "severity": "High|Medium|Low", "description": "Detailed explanation of the gap and why it matters" }
  ],
  "technicalQuestions": [
    { "question": "The interview question", "intention": "Why the interviewer asks this", "answer": "Detailed suggested answer with key points", "difficulty": "Easy|Medium|Hard" }
  ],
  "behavioralQuestions": [
    { "question": "The behavioral question", "intention": "What the interviewer is assessing", "answer": "STAR method suggested response" }
  ],
  "preparationPlan": [
    { "day": 1, "focus": "Topic focus", "tasks": ["Specific action item 1", "Specific action item 2"], "resources": ["Resource or link suggestion"] }
  ]
}

Important:
- Be honest about the match score. Don't inflate it.
- Provide 5-8 skill gaps with realistic severity ratings.
- Include 6-8 technical questions ranging from Easy to Hard.
- Include 4-5 behavioral questions.
- Create a 7-day preparation plan with specific, actionable tasks.
- All content must be realistic and specific to the role.`;

    const completion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 4000,
      response_format: { type: 'json_object' }
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Empty response from AI');
    }

    const report = JSON.parse(content);

    // Validate required fields
    if (!report.title || typeof report.matchScore !== 'number') {
      throw new Error('Invalid report structure from AI');
    }

    return report;
  } catch (error) {
    console.error('AI Service Error:', error);
    throw new Error(`Failed to generate interview report: ${error.message}`);
  }
};

export const generateResume = async (originalResume, skillGaps, jobDescription) => {
  try {
    const gapsText = skillGaps.map(g => `- ${g.skill} (${g.severity}): ${g.description}`).join('\n');

    const prompt = `${SYSTEM_PROMPT}

You are an expert resume writer. Create an improved, professional resume for the candidate based on their original resume, the job description, and identified skill gaps.

ORIGINAL RESUME:
${originalResume}

JOB DESCRIPTION:
${jobDescription}

IDENTIFIED SKILL GAPS TO ADDRESS:
${gapsText}

Create a polished, ATS-friendly resume that:
1. Highlights existing relevant skills and experience
2. Suggests how to frame transferable skills to address gaps
3. Uses strong action verbs and quantifiable achievements
4. Follows modern resume best practices
5. Is formatted in clean Markdown

Return a JSON object:
{
  "resumeMarkdown": "The complete resume in professional Markdown format",
  "summary": "A brief summary of key improvements made",
  "keyAdditions": ["Specific addition 1", "Specific addition 2"]
}`;

    const completion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 4000,
      response_format: { type: 'json_object' }
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Empty response from AI');
    }

    return JSON.parse(content);
  } catch (error) {
    console.error('Resume Generation Error:', error);
    throw new Error(`Failed to generate resume: ${error.message}`);
  }
};
