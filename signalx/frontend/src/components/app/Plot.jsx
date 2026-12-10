import createPlotlyComponent from "react-plotly.js/factory";
import Plotly from "plotly.js-dist-min";

const P = createPlotlyComponent(Plotly);
const AX = { gridcolor: "rgba(255,255,255,0.06)", zerolinecolor: "rgba(255,255,255,0.1)", tickfont: { size: 11 } };

export default function Plot({ data, layout = {}, height = 340 }) {
  return (
    <P
      data={data}
      layout={{
        autosize: true, height, paper_bgcolor: "rgba(0,0,0,0)", plot_bgcolor: "rgba(0,0,0,0)",
        font: { color: "#d4d4d8", family: "DM Sans, sans-serif" }, margin: { l: 52, r: 12, t: 8, b: 36 },
        legend: { orientation: "h", y: 1.12, font: { size: 11 } }, hovermode: "x unified",
        hoverlabel: { bgcolor: "#0c0e14", bordercolor: "#34F5A6", font: { color: "#fff" } },
        ...layout, xaxis: { ...AX, ...layout.xaxis }, yaxis: { ...AX, ...layout.yaxis },
      }}
      config={{ displayModeBar: false, responsive: true }}
      useResizeHandler
      style={{ width: "100%" }}
    />
  );
}
