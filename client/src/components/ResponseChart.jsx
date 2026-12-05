
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

const ResponseChart = ({ data }) => {
    const chartData = data.map(check => ({
        time: new Date(check.checkedAt).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        }),
        responseTime: check.responseTime,
        status: check.status
    }));

    return (
        <div className="chart-container">
            <div className="chart-heading">
                <div>
                    <h3>Response Time</h3>
                    <p>Historical website performance</p>
                </div>

                <span>Last 100 checks</span>
            </div>

            {chartData.length === 0 ? (
                <div className="empty-chart">
                    No monitoring history available yet.
                </div>
            ) : (
                <ResponsiveContainer width="100%" height={260}>
                    <LineChart data={chartData}>
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#263244"
                        />

                        <XAxis
                            dataKey="time"
                            stroke="#94a3b8"
                            tick={{ fontSize: 11 }}
                        />

                        <YAxis
                            stroke="#94a3b8"
                            tick={{ fontSize: 11 }}
                            unit=" ms"
                        />

                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#172033',
                                border: '1px solid #334155',
                                borderRadius: '8px',
                                color: '#fff'
                            }}
                            formatter={(value) => [`${value} ms`, 'Response Time']}
                        />

                        <Line
                            type="monotone"
                            dataKey="responseTime"
                            stroke="#B9684D"
                            strokeWidth={2.5}
                            dot={false}
                            activeDot={{ r: 5 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            )}
        </div>
    );
};

export default ResponseChart;
