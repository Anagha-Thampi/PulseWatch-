
import { useState } from 'react';
import {
    Sparkles,
    BrainCircuit,
    AlertCircle,
    RefreshCw,
    CheckCircle2,
    Lightbulb
} from 'lucide-react';

import { explainWebsite } from '../services/api';

const AiDiagnosis = ({ websiteId }) => {
    const [diagnosis, setDiagnosis] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleDiagnosis = async () => {
        setLoading(true);
        setError('');
        setDiagnosis(null);

        try {
            const response = await explainWebsite(websiteId);
            setDiagnosis(response.data.diagnosis);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to generate AI diagnosis. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="ai-diagnosis">
            <div className="ai-header">
                <div className="ai-heading">
                    <div className="ai-icon">
                        <BrainCircuit size={22} />
                    </div>

                    <div>
                        <h3>AI Problem Diagnosis</h3>
                        <p>Understand what's happening with your website.</p>
                    </div>
                </div>

                <span className="ai-powered">
                    <Sparkles size={13} />
                    Powered by AI
                </span>
            </div>

            {!diagnosis && (
                <div className="ai-intro">
                    <p>
                        Let AI analyze the latest monitoring result and
                        explain any detected issue in simple language.
                    </p>

                    <button
                        className="ai-button"
                        onClick={handleDiagnosis}
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <RefreshCw size={16} className="spin" />
                                Analyzing...
                            </>
                        ) : (
                            <>
                                <Sparkles size={16} />
                                Explain with AI
                            </>
                        )}
                    </button>
                </div>
            )}

            {loading && (
                <div className="ai-loading">
                    Analyzing monitoring data...
                </div>
            )}

            {error && (
                <div className="ai-error">
                    <AlertCircle size={17} />
                    {error}
                    <button onClick={handleDiagnosis}>Retry</button>
                </div>
            )}

            {diagnosis && (
                <div className="diagnosis-result">
                    <div className="diagnosis-summary">
                        <CheckCircle2 size={19} />
                        <p>{diagnosis.summary}</p>
                    </div>

                    <div className="diagnosis-details">
                        <div>
                            <span>Likely cause</span>
                            <strong>{diagnosis.likelyCause}</strong>
                        </div>

                        <div>
                            <span>Severity</span>
                            <strong className={`severity ${diagnosis.severity?.toLowerCase()}`}>
                                {diagnosis.severity}
                            </strong>
                        </div>

                        <div>
                            <span>Confidence</span>
                            <strong>{diagnosis.confidence}</strong>
                        </div>
                    </div>

                    <div className="recommended-action">
                        <Lightbulb size={18} />
                        <div>
                            <strong>Recommended action</strong>
                            <p>{diagnosis.recommendedAction}</p>
                        </div>
                    </div>

                    <button
                        className="ai-button secondary-ai-button"
                        onClick={handleDiagnosis}
                        disabled={loading}
                    >
                        <RefreshCw size={15} />
                        Analyze again
                    </button>

                    <p className="ai-disclaimer">
                        AI-generated explanation based on the latest
                        monitoring result. Possible causes are not
                        guaranteed diagnoses.
                    </p>
                </div>
            )}
        </div>
    );
};

export default AiDiagnosis;
