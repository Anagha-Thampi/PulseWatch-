
import Groq from 'groq-sdk';

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

export const generateDiagnosis = async (website, check) => {
    
const prompt = {
    websiteName: website.name,
    websiteUrl: website.url,
    currentStatus: check.status,
    responseTime: check.responseTime,
    httpStatusCode: check.statusCode,

    technicalError: check.error || 'No technical error recorded',
    errorType: check.errorType || 'Unknown',

    sslValid: check.sslValid,
    sslExpiresAt: check.sslExpiresAt,
    sslDaysRemaining: check.sslDaysRemaining,

    checkedAt: check.checkedAt
};


    const completion = await groq.chat.completions.create({
        model: 'openai/gpt-oss-20b',

        messages: [
            {
                role: 'system',
                content: `
You are a website reliability analyst.

Analyze the monitoring information provided and explain the problem
in simple language that a non-technical person can understand.

Rules:
1. Only use the monitoring evidence provided.
2. Never invent an error or claim a cause is confirmed without evidence.
3. Clearly distinguish confirmed observations from possible causes.
4. If the evidence is insufficient, say so.
5. If the website is UP, explain that no problem was detected.
6. Keep the explanation concise and useful.
Use errorType and SSL information when available.
If an SSL certificate is confirmed expired, explain that clearly.
Do not claim a certificate is expired based only on a generic SSL error.

Return a JSON object with these fields:
{
    "summary": "One sentence explaining the situation",
    "likelyCause": "The likely cause or Unknown",
    "severity": "Low, Medium, High, or Critical",
    "recommendedAction": "What the user should do",
    "confidence": "Low, Medium, or High"
}
`
            },
            {
                role: 'user',
                content: JSON.stringify(prompt)
            }
        ],

        response_format: {
            type: 'json_object'
        },

        temperature: 0.2,
        max_completion_tokens: 400
    });

    const content = completion.choices[0].message.content;

    return JSON.parse(content);
};
