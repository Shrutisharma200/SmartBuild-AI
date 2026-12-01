const { GoogleGenAI } = require('@google/genai')

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
})

const generateContentWithRetry = async (contents) => {
    const models = [
        'gemini-3.5-flash-lite',
        'gemini-3.8-flash'
    ]

    let lastError

    for (const model of models) {
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                return await ai.models.generateContent({
                    model,
                    contents
                })

            } catch (error) {
                lastError = error

                if (error.status === 429) {
                    break
                }

                if (![500, 503].includes(error.status)) {
                    throw error
                }

                if (attempt === 3) break

                await new Promise(resolve =>
                    setTimeout(resolve, attempt * 3000)
                )
            }
        }
    }

    const finalError = new Error(
        'All Gemini models are currently unavailable'
    )

    finalError.status = lastError?.status

    throw finalError
}

ai.generateContentWithRetry = generateContentWithRetry

module.exports = ai
