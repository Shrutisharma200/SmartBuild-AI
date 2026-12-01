import { useState } from "react"

const API = "https://smartbuild-ai-backend.onrender.com/api/ai"

const tools = [
    { id: "cost", title: "Cost Prediction", description: "Estimate construction cost", icon: "💰" },
    { id: "delay", title: "Delay-Risk Detection", description: "Identify project delays", icon: "⚠️" },
    { id: "materials", title: "Material Forecasting", description: "Estimate material requirements", icon: "🧱" },
    { id: "progress", title: "Progress Analysis", description: "Analyze project completion", icon: "📊" },
    { id: "daily", title: "Daily Report Summary", description: "Summarize daily construction work", icon: "📝" }
]

const inputStyle = {
    background: "#ffffff",
    borderRadius: "8px",
    fontSize: "14px"
}

const cardStyle = {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "14px",
    boxShadow: "0 3px 12px rgba(0,0,0,0.04)"
}

const buttonStyle = {
    background: "#f59e0b",
    border: "none"
}

function ResultList({ title, items }) {
    if (!items?.length) return null

    return (
        <div className="mb-3">
            <strong>{title}</strong>
            <ul className="mb-0 mt-1">
                {items.map((item, index) => (
                    <li key={index}>{item}</li>
                ))}
            </ul>
        </div>
    )
}

function FullDetails({ children }) {
    return (
        <details className="mt-3">
            <summary style={{ cursor: "pointer", color: "#f59e0b", fontWeight: "600" }}>
                View Full Details
            </summary>
            <div className="mt-3">{children}</div>
        </details>
    )
}

export default function AIInsights({setActivePage}) {
    const [activeTool, setActiveTool] = useState(null)
    const [loading, setLoading] = useState(false)

    // Cost Prediction
    const [projectName, setProjectName] = useState("")
    const [area, setArea] = useState("")
    const [floors, setFloors] = useState("")
    const [location, setLocation] = useState("")
    const [quality, setQuality] = useState("Standard")
    const [areaType, setAreaType] = useState("total")
    const [prediction, setPrediction] = useState(null)

    // Delay Risk
    const [delayProject, setDelayProject] = useState("")
    const [delayDetails, setDelayDetails] = useState("")
    const [delayRisk, setDelayRisk] = useState(null)

    // Material Forecast
    const [materialProject, setMaterialProject] = useState("")
    const [materialDetails, setMaterialDetails] = useState("")
    const [materialForecast, setMaterialForecast] = useState(null)

    // Progress Analysis
    const [progressProject, setProgressProject] = useState("")
    const [progressDetails, setProgressDetails] = useState("")
    const [progressAnalysis, setProgressAnalysis] = useState(null)

    // Daily Report
    const [dailyReport, setDailyReport] = useState("")
    const [reportSummary, setReportSummary] = useState(null)

    // Common API function
    const sendRequest = async (endpoint, body, setResult, resultKey) => {
        try {
            setLoading(true)
            setResult(null)

            const response = await fetch(`${API}/${endpoint}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify(body)
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || "Something went wrong.")
            }

            if (!data[resultKey]) {
                throw new Error("AI returned an incomplete response.")
            }

            setResult(data[resultKey])

        } catch (error) {
            console.error("AI Request Error:", error)
            alert(error.message || "Unable to connect to server.")
        } finally {
            setLoading(false)
        }
    }

    // Currency format
    const formatCurrency = (amount) => {
        if (amount == null) return "N/A"
        return `₹${Number(amount).toLocaleString("en-IN")}`
    }

    // 1. Cost Prediction
    const handleCostPrediction = () => {
        if (
            !projectName.trim() ||
            !area.trim() ||
            !floors.trim() ||
            !location.trim() ||
            !Number.isFinite(Number(area)) ||
            Number(area) <= 0 ||
            !Number.isInteger(Number(floors)) ||
            Number(floors) <= 0
        ) {
            alert("Please enter valid project details.")
            return
        }

        const projectDetails = {
            projectName: projectName.trim(),
            area: Number(area),
            floors: Number(floors),
            location: location.trim(),
            quality,
            areaType
        }

        sendRequest("predict-cost", { projectDetails }, setPrediction, "prediction")
    }

    // 2. Delay Risk
    const handleDelayRisk = () => {
        if (!delayProject.trim() || !delayDetails.trim()) {
            alert("Please enter project name and task details.")
            return
        }

        const projectDetails = {
            projectName: delayProject.trim(),
            details: delayDetails.trim()
        }

        sendRequest("detect-delay-risk", { projectDetails }, setDelayRisk, "delayRisk")
    }

    // 3. Material Forecast
    const handleMaterialForecast = () => {
        if (!materialProject.trim() || !materialDetails.trim()) {
            alert("Please enter project name and material details.")
            return
        }

        const projectDetails = {
            projectName: materialProject.trim(),
            details: materialDetails.trim()
        }

        sendRequest("forecast-materials", { projectDetails }, setMaterialForecast, "materialForecast")
    }

    // 4. Progress Analysis
    const handleProgressAnalysis = () => {
        if (!progressProject.trim() || !progressDetails.trim()) {
            alert("Please enter project name and progress details.")
            return
        }

        const projectDetails = {
            projectName: progressProject.trim(),
            details: progressDetails.trim()
        }

        sendRequest("analyze-progress", { projectDetails }, setProgressAnalysis, "progressAnalysis")
    }

    // 5. Daily Report Summary
    const handleReportSummary = () => {
        if (!dailyReport.trim()) {
            alert("Please enter a daily report.")
            return
        }

        sendRequest(
            "summarize-report",
            { report: dailyReport.trim() },
            setReportSummary,
            "summary"
        )
    }

    const selectedTool = tools.find(tool => tool.id === activeTool)

    return (
        <div className="container-fluid p-3 p-lg-4">

            {/* Page Heading */}
            <div className="mb-4">
                <h2 className="fw-bold mb-2" style={{ color: "#14213d" }}>
                    🤖 Smart AI Analysis
                </h2>

                <p className="text-dark mb-0">
                    Get intelligent insights about your construction projects.
                </p>
            </div>

            {/* AI Feature Cards */}
            <div className="row g-3">
                {tools.map(tool => (
                    <div className="col-12 col-sm-6 col-xl-4" key={tool.id}>
                        <div
                            onClick={() => setActiveTool(
                                activeTool === tool.id ? null : tool.id
                            )}
                            className="p-3 h-100"
                            style={{
                                ...cardStyle,
                                cursor: "pointer",
                                borderLeft: activeTool === tool.id
                                    ? "5px solid #f59e0b"
                                    : "5px solid transparent"
                            }}
                        >
                            <div className="d-flex align-items-center gap-3">
                                <div
                                    className="d-flex align-items-center justify-content-center rounded-3"
                                    style={{
                                        width: "48px",
                                        height: "48px",
                                        background: "#f3f4f6",
                                        fontSize: "25px",
                                        flexShrink: 0
                                    }}
                                >
                                    {tool.icon}
                                </div>

                                <div>
                                    <h6 className="fw-bold mb-1 text-dark">
                                        {tool.title}
                                    </h6>

                                    <small className="text-secondary">
                                        {tool.description}
                                    </small>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Selected Feature Form */}
            {selectedTool && (
                <div className="mt-4 p-3 p-lg-4" style={cardStyle}>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <div className="d-flex align-items-center gap-3">
                            <span style={{ fontSize: "30px" }}>
                                {selectedTool.icon}
                            </span>

                            <div>
                                <h5 className="fw-bold mb-1 text-dark">
                                    {selectedTool.title}
                                </h5>

                                <small className="text-secondary">
                                    Enter your project information below.
                                </small>
                            </div>
                        </div>

                        <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => setActiveTool(null)}
                        >
                            ✕
                        </button>
                    </div>

                    {/* Cost Prediction */}
                    {activeTool === "cost" && (
                        <>
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label text-dark">Project Name</label>
                                    <input
                                        className="form-control"
                                        style={inputStyle}
                                        placeholder="e.g. My Building Project"
                                        value={projectName}
                                        onChange={e => setProjectName(e.target.value)}
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label text-dark">Built-up Area (sq.ft.)</label>
                                    <input
                                        type="number"
                                        min="1"
                                        className="form-control"
                                        style={inputStyle}
                                        placeholder="e.g. 2000"
                                        value={area}
                                        onChange={e => setArea(e.target.value)}
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label text-dark">Number of Floors</label>
                                    <input
                                        type="number"
                                        min="1"
                                        step="1"
                                        className="form-control"
                                        style={inputStyle}
                                        placeholder="e.g. 2"
                                        value={floors}
                                        onChange={e => setFloors(e.target.value)}
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label text-dark">Location</label>
                                    <input
                                        className="form-control"
                                        style={inputStyle}
                                        placeholder="e.g. Jamshedpur"
                                        value={location}
                                        onChange={e => setLocation(e.target.value)}
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label text-dark">Construction Quality</label>
                                    <select
                                        className="form-select"
                                        style={inputStyle}
                                        value={quality}
                                        onChange={e => setQuality(e.target.value)}
                                    >
                                        <option value="Basic">Basic</option>
                                        <option value="Standard">Standard</option>
                                        <option value="Premium">Premium</option>
                                        <option value="Luxury">Luxury</option>
                                    </select>
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label text-dark">Area Type</label>
                                    <select
                                        className="form-select"
                                        style={inputStyle}
                                        value={areaType}
                                        onChange={e => setAreaType(e.target.value)}
                                    >
                                        <option value="total">Total area of all floors</option>
                                        <option value="perFloor">Area per floor</option>
                                    </select>
                                </div>
                            </div>

                            <small className="text-secondary d-block my-3">
                                Select Total if area includes all floors.
                                Select Per Floor if area is for one floor only.
                            </small>

                            <button
                                className="btn text-white"
                                style={buttonStyle}
                                onClick={handleCostPrediction}
                                disabled={loading}
                            >
                                {loading ? "Estimating..." : "💰 Estimate Cost"}
                            </button>

                            {prediction && (
                                <div className="mt-4 p-3 rounded-3" style={{ background: "#e8f0ff" }}>
                                    <h6 className="fw-bold text-dark">Cost Estimate</h6>

                                    <h3 className="fw-bold text-primary">
                                        {prediction.status === "Estimated"
                                            ? `${formatCurrency(prediction.estimatedCostMin)} – ${formatCurrency(prediction.estimatedCostMax)}`
                                            : "Estimate unavailable"}
                                    </h3>

                                    <p className="text-dark mb-0">
                                        {prediction.areaDetails}
                                    </p>

                                    <FullDetails>
                                        <p>{prediction.calculation}</p>
                                        <ResultList title="Assumptions" items={prediction.assumptions} />
                                        <ResultList title="Additional Information Needed" items={prediction.missingData} />

                                        {prediction.clarificationQuestion && (
                                            <p>
                                                <strong>Question:</strong> {prediction.clarificationQuestion}
                                            </p>
                                        )}
                                    </FullDetails>
                                </div>
                            )}
                        </>
                    )}

                    {/* Delay Risk */}
                    {activeTool === "delay" && (
                        <>
                            <label className="form-label text-dark">Project Name</label>
                            <input
                                className="form-control mb-3"
                                style={inputStyle}
                                placeholder="e.g. My Building Project"
                                value={delayProject}
                                onChange={e => setDelayProject(e.target.value)}
                            />

                            <label className="form-label text-dark">Task Details</label>
                            <textarea
                                className="form-control mb-2"
                                style={inputStyle}
                                rows="4"
                                placeholder="e.g. Enter your task details here"
                                value={delayDetails}
                                onChange={e => setDelayDetails(e.target.value)}
                            />

                            <small className="text-secondary d-block mb-3">
                                Include task names, due dates and their status.
                            </small>

                            <button
                                className="btn text-white"
                                style={buttonStyle}
                                onClick={handleDelayRisk}
                                disabled={loading}
                            >
                                {loading ? "Checking..." : "⚠️ Check Delay Risk"}
                            </button>

                            {delayRisk && (
                                <div className="mt-4 p-3 rounded-3" style={{ background: "#fff0df" }}>
                                    <h6 className="fw-bold text-dark">Delay Analysis</h6>

                                    <h3 className="fw-bold" style={{ color: "#c46b13" }}>
                                        {delayRisk.riskLevel} Risk
                                    </h3>

                                    <p className="text-dark mb-0">
                                        {delayRisk.reasons?.[0] || "Analysis completed."}
                                    </p>

                                    <FullDetails>
                                        <ResultList title="Affected Tasks" items={delayRisk.affectedTasks} />
                                        <ResultList title="Reasons" items={delayRisk.reasons} />
                                        <ResultList title="Suggested Actions" items={delayRisk.actions} />
                                    </FullDetails>
                                </div>
                            )}
                        </>
                    )}

                    {/* Material Forecast */}
                    {activeTool === "materials" && (
                        <>
                            <label className="form-label text-dark">Project Name</label>
                            <input
                                className="form-control mb-3"
                                style={inputStyle}
                                placeholder="e.g. My Building Project"
                                value={materialProject}
                                onChange={e => setMaterialProject(e.target.value)}
                            />

                            <label className="form-label text-dark">Project Details</label>
                            <textarea
                                className="form-control mb-2"
                                style={inputStyle}
                                rows="4"
                                placeholder="e.g. Enter construction details here"
                                value={materialDetails}
                                onChange={e => setMaterialDetails(e.target.value)}
                            />

                            <small className="text-secondary d-block mb-3">
                                Include building area, floors, construction type,
                                stage and consumed quantities.
                            </small>

                            <button
                                className="btn text-white"
                                style={buttonStyle}
                                onClick={handleMaterialForecast}
                                disabled={loading}
                            >
                                {loading ? "Estimating..." : "🧱 Estimate Materials"}
                            </button>

                            {materialForecast && (
                                <div className="mt-4 p-3 rounded-3" style={{ background: "#e5f6ed" }}>
                                    <h6 className="fw-bold text-dark">Material Forecast</h6>

                                    <h5 className="fw-bold text-success">
                                        {materialForecast.status}
                                    </h5>

                                    <p className="text-dark mb-0">
                                        {materialForecast.materials?.filter(
                                            item => item.remaining != null
                                        ).length || 0} materials have remaining quantities available.
                                    </p>

                                    <FullDetails>
                                        <div className="table-responsive">
                                            <table className="table table-bordered table-sm">
                                                <thead>
                                                    <tr>
                                                        <th>Material</th>
                                                        <th>Total</th>
                                                        <th>Used</th>
                                                        <th>Remaining</th>
                                                    </tr>
                                                </thead>

                                                <tbody>
                                                    {materialForecast.materials?.map((item, index) => (
                                                        <tr key={index}>
                                                            <td>
                                                                {item.name}
                                                                <br />
                                                                <small>{item.unit}</small>
                                                            </td>
                                                            <td>{item.totalEstimated ?? "N/A"}</td>
                                                            <td>{item.consumed ?? "N/A"}</td>
                                                            <td>{item.remaining ?? "N/A"}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>

                                        <ResultList title="Assumptions" items={materialForecast.assumptions} />
                                        <ResultList title="Additional Information Needed" items={materialForecast.missingData} />
                                    </FullDetails>
                                </div>
                            )}
                        </>
                    )}

                    {/* Progress Analysis */}
                    {activeTool === "progress" && (
                        <>
                            <label className="form-label text-dark">Project Name</label>
                            <input
                                className="form-control mb-3"
                                style={inputStyle}
                                placeholder="e.g. My Building Project"
                                value={progressProject}
                                onChange={e => setProgressProject(e.target.value)}
                            />

                            <label className="form-label text-dark">Progress Details</label>
                            <textarea
                                className="form-control mb-2"
                                style={inputStyle}
                                rows="4"
                                placeholder="e.g. Enter completed and pending tasks"
                                value={progressDetails}
                                onChange={e => setProgressDetails(e.target.value)}
                            />

                            <small className="text-secondary d-block mb-3">
                                Include total, completed, pending and delayed tasks.
                            </small>

                            <button
                                className="btn text-white"
                                style={buttonStyle}
                                onClick={handleProgressAnalysis}
                                disabled={loading}
                            >
                                {loading ? "Analyzing..." : "📊 Analyze Progress"}
                            </button>

                            {progressAnalysis && (
                                <div className="mt-4 p-3 rounded-3" style={{ background: "#eee9fa" }}>
                                    <h6 className="fw-bold text-dark">Project Progress</h6>

                                    <h2 className="fw-bold" style={{ color: "#7961a8" }}>
                                        {progressAnalysis.overallProgress == null
                                            ? "Not Available"
                                            : `${progressAnalysis.overallProgress}%`}
                                    </h2>

                                    <p className="text-dark mb-0">
                                        {progressAnalysis.currentStatus || "Analysis completed."}
                                    </p>

                                    <FullDetails>
                                        <ResultList title="Completed Tasks" items={progressAnalysis.completedTasks} />
                                        <ResultList title="Pending Tasks" items={progressAnalysis.pendingTasks} />
                                        <ResultList title="Delayed Activities" items={progressAnalysis.delayedActivities} />
                                        <ResultList title="Observations" items={progressAnalysis.observations} />
                                        <ResultList title="Next Actions" items={progressAnalysis.nextActions} />
                                        <ResultList title="Additional Information Needed" items={progressAnalysis.missingData} />
                                    </FullDetails>
                                </div>
                            )}
                        </>
                    )}

                    {/* Daily Report */}
                    {activeTool === "daily" && (
                        <>
                            <label className="form-label text-dark">Daily Work Report</label>
                            <textarea
                                className="form-control mb-2"
                                style={inputStyle}
                                rows="4"
                                placeholder="e.g. Describe today's construction work"
                                value={dailyReport}
                                onChange={e => setDailyReport(e.target.value)}
                            />

                            <small className="text-secondary d-block mb-3">
                                Describe completed work, problems and next steps.
                            </small>

                            <button
                                className="btn text-white"
                                style={buttonStyle}
                                onClick={handleReportSummary}
                                disabled={loading}
                            >
                                {loading ? "Summarizing..." : "📝 Generate Summary"}
                            </button>

                            {reportSummary && (
                                <div className="mt-4 p-3 rounded-3" style={{ background: "#e2f5f8" }}>
                                    <h6 className="fw-bold text-dark">Daily Report Summary</h6>

                                    <p className="text-dark mb-0">
                                        {reportSummary.summary}
                                    </p>

                                    <FullDetails>
                                        <ResultList title="Completed Work" items={reportSummary.completedWork} />
                                        <ResultList title="Issues" items={reportSummary.issues} />
                                        <ResultList title="Next Steps" items={reportSummary.nextSteps} />
                                    </FullDetails>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    )
}
