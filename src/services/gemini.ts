// OpenRouter API service for AI responses

export const OPENROUTER_API_KEY = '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';
export const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
export const OPENROUTER_MODEL = 'meta-llama/llama-3.3-70b-instruct:free';

export interface ResumeAnalysis {
  suggestions: string[];
  strengths: string[];
  improvements: string[];
  summary: string;
}

export async function analyzeResume(resumeText: string, jobDescription?: string): Promise<ResumeAnalysis> {
  try {
    const prompt = jobDescription
      ? `Analyze this resume and provide suggestions for applying to this job:

Job Description: ${jobDescription}

Resume Text:
${resumeText}

Please provide:
1. Key strengths that match the job requirements
2. Areas for improvement
3. Specific suggestions to enhance the resume for this job
4. A brief summary of the resume

Format your response as a structured analysis.`

      : `Analyze this resume and provide suggestions:

Resume Text:
${resumeText}

Please provide:
1. Key strengths
2. Areas for improvement
3. Specific suggestions to enhance the resume
4. A brief summary

Format your response as a structured analysis.`;

    const text = await generateOpenRouterText(prompt);

    // Parse the response into structured format
    return parseGeminiResponse(text);
  } catch (error) {
    console.error('Error analyzing resume:', error);
    return {
      suggestions: ['Unable to analyze resume. Please try again.'],
      strengths: [],
      improvements: [],
      summary: 'Analysis unavailable.',
    };
  }
}

export async function generateOpenRouterText(prompt: string): Promise<string> {
  try {
    const headers: Record<string, string> = {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    };

    // Add optional headers if window is available (browser context)
    if (typeof window !== 'undefined') {
      headers['HTTP-Referer'] = window.location.origin; // Optional. Site URL for rankings on openrouter.ai.
      headers['X-Title'] = 'Adapti-Learn'; // Optional. Site title for rankings on openrouter.ai.
    }

    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error('OpenRouter API error response:', errorBody);
      throw new Error(`OpenRouter API error: ${response.status}. ${errorBody.substring(0, 200)}`);
    }

    const data = await response.json();
    
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) {
      console.error('Empty response from OpenRouter. Full response:', JSON.stringify(data, null, 2));
      throw new Error('Empty response from OpenRouter. Please try again.');
    }
    return text;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to connect to OpenRouter API. Please check your connection and try again.');
  }
}

// Keep the old function names for backward compatibility
export const generateChatGPTText = generateOpenRouterText;
export const generateGeminiText = generateOpenRouterText;

function parseGeminiResponse(text: string): ResumeAnalysis {
  // Simple parsing - in production, you'd want more robust parsing
  const lines = text.split('\n').filter(line => line.trim());
  
  const strengths: string[] = [];
  const improvements: string[] = [];
  const suggestions: string[] = [];
  let summary = '';

  let currentSection = '';
  
  for (const line of lines) {
    const lowerLine = line.toLowerCase();
    
    if (lowerLine.includes('strength') || lowerLine.includes('strong')) {
      currentSection = 'strengths';
    } else if (lowerLine.includes('improvement') || lowerLine.includes('weakness') || lowerLine.includes('area for')) {
      currentSection = 'improvements';
    } else if (lowerLine.includes('suggestion') || lowerLine.includes('recommendation')) {
      currentSection = 'suggestions';
    } else if (lowerLine.includes('summary') || lowerLine.includes('overview')) {
      currentSection = 'summary';
    } else if (line.trim().startsWith('-') || line.trim().startsWith('•') || line.trim().match(/^\d+\./)) {
      const cleanLine = line.replace(/^[-•\d.\s]+/, '').trim();
      
      if (currentSection === 'strengths' && cleanLine) {
        strengths.push(cleanLine);
      } else if (currentSection === 'improvements' && cleanLine) {
        improvements.push(cleanLine);
      } else if (currentSection === 'suggestions' && cleanLine) {
        suggestions.push(cleanLine);
      }
    } else if (currentSection === 'summary' && line.trim()) {
      summary += line.trim() + ' ';
    }
  }

  // If parsing didn't work well, use the raw text
  if (strengths.length === 0 && improvements.length === 0 && suggestions.length === 0) {
    const paragraphs = text.split('\n\n').filter(p => p.trim());
    suggestions.push(...paragraphs.slice(0, 5));
    summary = paragraphs[0] || text.substring(0, 200);
  }

  return {
    suggestions: suggestions.length > 0 ? suggestions : ['Review your resume for grammar and formatting.'],
    strengths: strengths.length > 0 ? strengths : ['Your resume has been submitted for analysis.'],
    improvements: improvements.length > 0 ? improvements : ['Consider adding more specific achievements.'],
    summary: summary.trim() || text.substring(0, 200),
  };
}

// Extract text from PDF using PDF.js
// To use this, install PDF.js: npm install pdfjs-dist
// Then uncomment and use the code below
export async function extractTextFromPDF(file: File): Promise<string> {
  // TODO: Install pdfjs-dist package: npm install pdfjs-dist
  // Then uncomment the code below:
  
  /*
  import * as pdfjsLib from 'pdfjs-dist';
  
  // Set worker path (adjust based on your build setup)
  pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
  
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = async (e) => {
      try {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        
        let fullText = '';
        
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items
            .map((item: any) => item.str)
            .join(' ');
          fullText += pageText + '\n';
        }
        
        resolve(fullText);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
  */
  
  // Placeholder for now
  return Promise.resolve('PDF text extraction requires pdfjs-dist package. Please install it and uncomment the code above.');
}

