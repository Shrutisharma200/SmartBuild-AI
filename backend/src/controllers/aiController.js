
const ai = require('../services/geminiService')

// Common error handler
const handleAIError = (res, error, feature) => {
    console.error(`${feature} Error:`, error.message)

    const status = error.status === 429 ? 429 : 500

    return res.status(status).json({
        message: error.status === 429
            ? 'AI request limit reached. Please try again later.'
            : `${feature} failed. Please try again later.`
    })
}

// Generate and parse JSON from Gemini
const generateJSON = async (prompt) => {
    const response = await ai.generateContentWithRetry(prompt)

    if (!response?.text?.trim()) {
        throw new Error('AI returned an empty response')
    }

    let cleaned = response.text.trim()

    cleaned = cleaned
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/, '')
        .trim()

    const start = cleaned.indexOf('{')
    const end = cleaned.lastIndexOf('}')

    if (start === -1 || end === -1 || end < start) {
        throw new SyntaxError('Valid JSON not found')
    }

    return JSON.parse(cleaned.substring(start, end + 1))
}

// Common project details validation
const isValidProjectDetails = (details) => {
    return (
        details &&
        typeof details === 'object' &&
        !Array.isArray(details)
    )
}

// Common AI instructions
const commonRules = `
IMPORTANT RULES:
- Use only the information provided by the user.
- Never invent project details, quantities, dates or facts.
- Use simple, clear English.
- Keep responses short and easy for a construction project manager to understand.
- Give practical suggestions instead of technical explanations.
- If information is missing, clearly mention it.
- Never present assumptions as confirmed facts.
- Return valid JSON only. Do not include Markdown or extra text.
`

// 1. Daily Report Summarization
const summarizeDailyReport = async (req, res) => {
    try {
        const { report } = req.body

        if (
            typeof report !== 'string' ||
            !report.trim()
        ) {
            return res.status(400).json({
                message: 'Please enter a daily report.'
            })
        }

        const result = await generateJSON(`
Summarize this construction daily report.

Daily Report:
${report}

${commonRules}

Return this exact JSON structure:
{
    "summary": "",
    "completedWork": [],
    "issues": [],
    "nextSteps": []
}

Additional rules:
- Summary must be under 60 words.
- List only work explicitly mentioned as completed.
- List only issues mentioned in the report.
- Include next steps only when stated or clearly assigned.
- Use empty arrays if information is unavailable.
`)

        if (
            typeof result.summary !== 'string' ||
            !Array.isArray(result.completedWork) ||
            !Array.isArray(result.issues) ||
            !Array.isArray(result.nextSteps)
        ) {
            throw new Error('Invalid daily report response')
        }

        return res.status(200).json({
            summary: result
        })

    } catch (error) {
        if (error instanceof SyntaxError) {
            return res.status(502).json({
                message: 'Could not process the report. Please try again.'
            })
        }

        return handleAIError(res, error, 'Daily report summarization')
    }
}


// 2. Construction Cost Prediction
const predictCost = async (req, res) => {
    try {
        const { projectDetails } = req.body

        if (!isValidProjectDetails(projectDetails)) {
            return res.status(400).json({
                message: 'Valid project details are required.'
            })
        }

        const {
            projectName,
            area,
            floors,
            location,
            quality,
            areaType
        } = projectDetails

        if (
            typeof projectName !== 'string' ||
            !projectName.trim() ||
            typeof location !== 'string' ||
            !location.trim() ||
            typeof area !== 'number' ||
            !Number.isFinite(area) ||
            area <= 0 ||
            !Number.isInteger(floors) ||
            floors <= 0 ||
            !['Basic', 'Standard', 'Premium', 'Luxury'].includes(quality) ||
            !['total', 'perFloor'].includes(areaType)
        ) {
            return res.status(400).json({
                message: 'Please provide valid project name, area, floors, location and quality.'
            })
        }

        const totalArea = areaType === 'perFloor'
            ? area * floors
            : area

        const result = await generateJSON(`
You are a construction cost estimation assistant.

Estimate an approximate residential construction cost in INR.

Project details:
Project Name: ${projectName.trim()}
Location: ${location.trim()}
Construction Quality: ${quality}
Floors: ${floors}
Area Entered: ${area} sq.ft.
Area Type: ${areaType}
Total Built-up Area: ${totalArea} sq.ft.

${commonRules}

Estimation instructions:
- Estimate using the given location and construction quality.
- Use the total built-up area provided above.
- Do not multiply the total built-up area by floors again.
- Give a reasonable approximate minimum and maximum cost.
- Both costs must be positive numbers.
- Minimum cost must be lower than maximum cost.
- Do not use an unsupported exact quotation.
- Mention important assumptions and missing details.
- If a reasonable estimate cannot be made, return Insufficient Data.
- Do not ask for area type, floors, location or quality because these are already provided.

Return this exact JSON structure:
{
    "status": "Estimated",
    "currency": "INR",
    "estimatedCostMin": 0,
    "estimatedCostMax": 0,
    "areaDetails": "",
    "calculation": "",
    "assumptions": [],
    "missingData": [],
    "clarificationQuestion": ""
}

If information is insufficient, use:
{
    "status": "Insufficient Data",
    "currency": "INR",
    "estimatedCostMin": null,
    "estimatedCostMax": null,
    "areaDetails": "",
    "calculation": "",
    "assumptions": [],
    "missingData": [],
    "clarificationQuestion": ""
}
`)

        if (
            !['Estimated', 'Insufficient Data'].includes(result.status) ||
            !Array.isArray(result.assumptions) ||
            !Array.isArray(result.missingData)
        ) {
            throw new Error('Invalid cost prediction response')
        }

        if (result.status === 'Estimated') {
            if (
                typeof result.estimatedCostMin !== 'number' ||
                !Number.isFinite(result.estimatedCostMin) ||
                result.estimatedCostMin <= 0 ||
                typeof result.estimatedCostMax !== 'number' ||
                !Number.isFinite(result.estimatedCostMax) ||
                result.estimatedCostMax < result.estimatedCostMin
            ) {
                throw new Error('Invalid estimated cost values')
            }

            const formattedArea = totalArea.toLocaleString('en-IN')

            const min = result.estimatedCostMin
            const max = result.estimatedCostMax

            const minRate = Math.round(min / totalArea)
            const maxRate = Math.round(max / totalArea)

            result.areaDetails = areaType === 'perFloor'
                ? `${area.toLocaleString('en-IN')} sq.ft. per floor × ${floors} floors = ${formattedArea} sq.ft. total built-up area.`
                : `${formattedArea} sq.ft. total built-up area across ${floors} floors.`

            result.calculation =
                `${formattedArea} sq.ft. × ₹${minRate.toLocaleString('en-IN')} to ₹${maxRate.toLocaleString('en-IN')} per sq.ft. = ₹${min.toLocaleString('en-IN')} to ₹${max.toLocaleString('en-IN')}.`

            result.currency = 'INR'
        } else {
            result.estimatedCostMin = null
            result.estimatedCostMax = null
            result.clarificationQuestion =
                typeof result.clarificationQuestion === 'string'
                    ? result.clarificationQuestion
                    : ''
        }

        return res.status(200).json({
            prediction: result
        })

    } catch (error) {
        if (error instanceof SyntaxError) {
            return res.status(502).json({
                message: 'AI returned an invalid response. Please try again.'
            })
        }

        return handleAIError(res, error, 'Cost prediction')
    }
}


// 3. Delay-Risk Detection
const detectDelayRisk = async (req, res) => {
    try {
        const { projectDetails } = req.body

        if (!isValidProjectDetails(projectDetails)) {
            return res.status(400).json({
                message: 'Valid project details are required.'
            })
        }

        const currentDate = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Kolkata'
        }).format(new Date())

        const result = await generateJSON(`
Analyze possible delays in this construction project.

Current Date: ${currentDate}

Project Details:
${JSON.stringify(projectDetails)}

${commonRules}

Analysis rules:
- Identify overdue tasks using their due dates and current status.
- A completed task must not be marked overdue.
- Consider only dates and task information actually provided.
- High risk: significant overdue work or multiple serious delays.
- Medium risk: some delays that may affect project work.
- Low risk: no significant delays found in the available data.
- Undetermined: insufficient information to assess risk.
- Do not invent task dependencies or reasons.
- Give short, practical actions to reduce identified risks.
- If information is insufficient, mention what is missing.

Return this exact JSON structure:
{
    "riskLevel": "Low",
    "affectedTasks": [],
    "reasons": [],
    "actions": []
}

Allowed riskLevel values:
Low, Medium, High, Undetermined.
`)

        if (
            !['Low', 'Medium', 'High', 'Undetermined'].includes(result.riskLevel) ||
            !Array.isArray(result.affectedTasks) ||
            !Array.isArray(result.reasons) ||
            !Array.isArray(result.actions)
        ) {
            throw new Error('Invalid delay risk response')
        }

        return res.status(200).json({
            delayRisk: result
        })

    } catch (error) {
        if (error instanceof SyntaxError) {
            return res.status(502).json({
                message: 'AI returned an invalid response. Please try again.'
            })
        }

        return handleAIError(res, error, 'Delay risk detection')
    }
}


// 4. Material Demand Forecasting
const forecastMaterialDemand = async (req, res) => {
    try {
        const { projectDetails } = req.body

        if (!isValidProjectDetails(projectDetails)) {
            return res.status(400).json({
                message: 'Valid project details are required.'
            })
        }

        const result = await generateJSON(`
Analyze the construction material requirements.

Project Details:
${JSON.stringify(projectDetails)}

${commonRules}

Material rules:
- Analyze Cement, Steel, Bricks and Sand.
- Use project dimensions and construction details only when provided.
- Never invent building area, dimensions or material quantities.
- If there is not enough information, use null for quantities.
- Do not assume consumed material is zero when consumption is not provided.
- Remaining = totalEstimated - consumed only when both values are available.
- Remaining quantity must not be negative.
- Use suitable units: bags, tonnes, pieces and cubic feet.
- Use Insufficient Data if reliable material quantities cannot be estimated.
- Clearly mention missing information.

Return this exact JSON structure:
{
    "status": "Estimated",
    "materials": [
        {
            "name": "Cement",
            "unit": "bags",
            "totalEstimated": null,
            "consumed": null,
            "remaining": null
        },
        {
            "name": "Steel",
            "unit": "tonnes",
            "totalEstimated": null,
            "consumed": null,
            "remaining": null
        },
        {
            "name": "Bricks",
            "unit": "pieces",
            "totalEstimated": null,
            "consumed": null,
            "remaining": null
        },
        {
            "name": "Sand",
            "unit": "cubic feet",
            "totalEstimated": null,
            "consumed": null,
            "remaining": null
        }
    ],
    "assumptions": [],
    "missingData": []
}
`)

        if (
            !['Estimated', 'Insufficient Data'].includes(result.status) ||
            !Array.isArray(result.materials) ||
            !Array.isArray(result.assumptions) ||
            !Array.isArray(result.missingData)
        ) {
            throw new Error('Invalid material forecast response')
        }

        const requiredMaterials = [
            'Cement',
            'Steel',
            'Bricks',
            'Sand'
        ]

        for (const name of requiredMaterials) {
            const material = result.materials.find(
                item => item.name?.toLowerCase() === name.toLowerCase()
            )

            if (!material) {
                throw new Error(`Missing material: ${name}`)
            }

            for (const field of [
                'totalEstimated',
                'consumed',
                'remaining'
            ]) {
                const value = material[field]

                if (
                    value !== null &&
                    (typeof value !== 'number' ||
                     !Number.isFinite(value) ||
                     value < 0)
                ) {
                    throw new Error(`Invalid ${field} for ${name}`)
                }
            }

            if (
                material.totalEstimated !== null &&
                material.consumed !== null
            ) {
                material.remaining = Math.max(
                    0,
                    material.totalEstimated - material.consumed
                )
            } else {
                material.remaining = null
            }
        }

        if (result.status === 'Insufficient Data') {
            result.materials = result.materials.map(material => ({
                ...material,
                totalEstimated: null,
                remaining: null
            }))
        }

        return res.status(200).json({
            materialForecast: result
        })

    } catch (error) {
        if (error instanceof SyntaxError) {
            return res.status(502).json({
                message: 'AI returned an invalid response. Please try again.'
            })
        }

        return handleAIError(res, error, 'Material demand forecasting')
    }
}


// 5. Project Progress Analysis
const analyzeProjectProgress = async (req, res) => {
    try {
        const { projectDetails } = req.body

        if (!isValidProjectDetails(projectDetails)) {
            return res.status(400).json({
                message: 'Valid project details are required.'
            })
        }

        const result = await generateJSON(`
Analyze the progress of this construction project.

Project Details:
${JSON.stringify(projectDetails)}

${commonRules}

Progress analysis rules:
- Calculate progress only when sufficient task or work data is available.
- Progress must be a number between 0 and 100, or null.
- Count tasks as completed only when their status indicates completion.
- Pending tasks must not be described as completed.
- Identify delayed activities only when dates support that conclusion.
- Do not assume the project is ahead or behind schedule without schedule data.
- Give simple observations and practical next actions.
- If information is insufficient, clearly mention what is missing.

Return this exact JSON structure:
{
    "overallProgress": null,
    "completedTasks": [],
    "pendingTasks": [],
    "currentStatus": "",
    "delayedActivities": [],
    "observations": [],
    "nextActions": [],
    "missingData": []
}
`)

        if (
            (
                result.overallProgress !== null &&
                (
                    typeof result.overallProgress !== 'number' ||
                    !Number.isFinite(result.overallProgress) ||
                    result.overallProgress < 0 ||
                    result.overallProgress > 100
                )
            ) ||
            !Array.isArray(result.completedTasks) ||
            !Array.isArray(result.pendingTasks) ||
            typeof result.currentStatus !== 'string' ||
            !Array.isArray(result.delayedActivities) ||
            !Array.isArray(result.observations) ||
            !Array.isArray(result.nextActions) ||
            !Array.isArray(result.missingData)
        ) {
            throw new Error('Invalid progress analysis response')
        }

        return res.status(200).json({
            progressAnalysis: result
        })

    } catch (error) {
        if (error instanceof SyntaxError) {
            return res.status(502).json({
                message: 'AI returned an invalid response. Please try again.'
            })
        }

        return handleAIError(res, error, 'Project progress analysis')
    }
}


module.exports = {
    summarizeDailyReport,
    predictCost,
    detectDelayRisk,
    forecastMaterialDemand,
    analyzeProjectProgress
}
