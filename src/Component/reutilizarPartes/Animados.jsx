// Muñecos animados en SVG para la portada: respiran, parpadean y algunos saludan.
// Cada persona se dibuja con los pies en (0, 0) y se ubica con "x", "y" y "escala".

const PIEL = ["#ffdbac", "#f1c27d", "#e0ac69", "#c68642", "#8d5524"];

function Pelo({ estilo, color }) {
    if (estilo === "calvo") return null;
    const corto = <path d="M-17,-141 a17,17 0 0 1 34,0 q-7,-8 -17,-8 q-10,0 -17,8 z" fill={color} />;
    if (estilo === "largo") {
        return (
            <g fill={color}>
                <path d="M-19,-138 a19,19 0 0 1 38,0 v24 q-4,4 -8,0 v-20 q-11,-9 -22,0 v20 q-4,4 -8,0 z" />
            </g>
        );
    }
    if (estilo === "mono") {
        return <g fill={color}>{corto}<circle cx="0" cy="-160" r="7" /></g>;
    }
    if (estilo === "rizado") {
        return (
            <g fill={color}>
                {[-14, -7, 0, 7, 14].map((x) => <circle key={x} cx={x} cy={-152 + Math.abs(x) * 0.5} r="7" />)}
            </g>
        );
    }
    return corto;
}

// Brazo colgando desde el hombro; "saluda" lo levanta y lo mueve.
function Brazo({ lado, piel, manga, saluda, retraso }) {
    const x = lado === "izq" ? -30 : 20;
    return (
        <g className={saluda ? "brazo saluda" : "brazo"} style={saluda ? { "--d": retraso } : undefined}>
            <rect x={x} y="-115" width="10" height="48" rx="5" fill={piel} />
            <rect x={x - 1} y="-117" width="12" height="20" rx="5" fill={manga} />
            <circle cx={x + 5} cy="-66" r="5.5" fill={piel} />
        </g>
    );
}

function Persona({ x, y = 270, escala = 1, piel = PIEL[1], pelo = "corto", colorPelo = "#2b1b12", camisa = "#4c9a2a", pantalon = "#2d4a7a", vestido, gorra, logo, saluda, retraso = "0s" }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${escala})`}>
            <g className="muneco" style={{ "--d": retraso }}>
                <ellipse cx="0" cy="2" rx="26" ry="5" fill="rgba(0,0,0,0.12)" />
                <ellipse cx="-9" cy="-3" rx="9" ry="4" fill="#3b2a22" />
                <ellipse cx="9" cy="-3" rx="9" ry="4" fill="#3b2a22" />
                {vestido ? (
                    <>
                        <rect x="-12" y="-34" width="8" height="32" rx="4" fill={piel} />
                        <rect x="4" y="-34" width="8" height="32" rx="4" fill={piel} />
                        <path d="M-20,-112 h40 l10,80 h-60 z" fill={vestido} />
                    </>
                ) : (
                    <>
                        <rect x="-15" y="-64" width="13" height="62" rx="5" fill={pantalon} />
                        <rect x="2" y="-64" width="13" height="62" rx="5" fill={pantalon} />
                        <rect x="-21" y="-118" width="42" height="60" rx="12" fill={camisa} stroke="rgba(0,0,0,0.08)" />
                    </>
                )}
                {logo && <circle cx="-9" cy="-103" r="4" fill="#1f7a2e" />}
                <Brazo lado="izq" piel={piel} manga={vestido || camisa} />
                <Brazo lado="der" piel={piel} manga={vestido || camisa} saluda={saluda} retraso={retraso} />
                <rect x="-5" y="-127" width="10" height="11" fill={piel} />
                <circle cx="0" cy="-141" r="17" fill={piel} />
                <Pelo estilo={pelo} color={colorPelo} />
                {gorra && (
                    <g fill="#ffffff" stroke="rgba(0,0,0,0.12)" strokeWidth="1">
                        <path d="M-18,-146 a18,16 0 0 1 36,0 z" />
                        <ellipse cx="9" cy="-146" rx="15" ry="3.5" />
                        <circle cx="0" cy="-153" r="3" fill="#1f7a2e" stroke="none" />
                    </g>
                )}
                <g className="ojos" style={{ "--d": retraso }}>
                    <circle cx="-6" cy="-140" r="1.9" fill="#2b2b2b" />
                    <circle cx="6" cy="-140" r="1.9" fill="#2b2b2b" />
                </g>
                <circle cx="-10" cy="-134" r="3" fill="#ff8a8a" opacity="0.45" />
                <circle cx="10" cy="-134" r="3" fill="#ff8a8a" opacity="0.45" />
                <path d="M-6,-133 q6,5 12,0" fill="none" stroke="#7a3b2e" strokeWidth="1.8" strokeLinecap="round" />
            </g>
        </g>
    );
}

function Fondo({ id, cielo, suelo }) {
    return (
        <>
            <defs>
                <linearGradient id={`cielo-${id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor={cielo[0]} />
                    <stop offset="1" stopColor={cielo[1]} />
                </linearGradient>
            </defs>
            <rect width="640" height="300" fill={`url(#cielo-${id})`} />
            <g className="sol">
                <circle cx="560" cy="62" r="42" fill="#ffcb3d" opacity="0.25" />
                <circle cx="560" cy="62" r="26" fill="#ffcb3d" />
            </g>
            <g className="nube"><ellipse cx="120" cy="60" rx="38" ry="12" fill="#fff" opacity="0.85" /><ellipse cx="140" cy="52" rx="22" ry="12" fill="#fff" opacity="0.85" /></g>
            <path d="M0,250 q160,-34 320,-8 t320,-6 v64 h-640 z" fill={suelo} />
        </>
    );
}

// En lugar de la foto de las familias reunidas.
export function EscenaFamilias() {
    return (
        <svg className="animado" viewBox="0 0 640 300" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Ilustración animada de familias del ministerio saludando">
            <Fondo id="familias" cielo={["#e9f8d4", "#fff8e1"]} suelo="#c9f26b" />
            <g className="corazones" fill="#ff6b8b">
                <path className="corazon" style={{ "--d": "0s" }} d="M210,120 c-6,-8 -18,-2 -12,8 l12,12 l12,-12 c6,-10 -6,-16 -12,-8z" />
                <path className="corazon" style={{ "--d": "1.6s" }} d="M430,110 c-5,-7 -15,-2 -10,7 l10,10 l10,-10 c5,-9 -5,-14 -10,-7z" />
            </g>
            <Persona x={70} piel={PIEL[3]} pelo="calvo" camisa="#9ad8ff" pantalon="#34495e" retraso="0.2s" />
            <Persona x={140} piel={PIEL[1]} pelo="largo" colorPelo="#5a3825" vestido="#ff8a6b" saluda retraso="0.5s" />
            <Persona x={198} y={272} escala={0.62} piel={PIEL[1]} pelo="mono" colorPelo="#5a3825" vestido="#d2b8ff" saluda retraso="0s" />
            <Persona x={262} piel={PIEL[2]} pelo="corto" colorPelo="#1a1a1a" camisa="#ffcb3d" pantalon="#2d4a7a" retraso="0.8s" />
            <Persona x={330} piel={PIEL[0]} pelo="corto" colorPelo="#c9c9c9" camisa="#9fe8c3" pantalon="#6b4f3a" retraso="1.1s" />
            <Persona x={396} y={272} escala={0.6} piel={PIEL[4]} pelo="rizado" colorPelo="#1a1a1a" camisa="#ff8a6b" pantalon="#2d4a7a" saluda retraso="0.3s" />
            <Persona x={460} piel={PIEL[4]} pelo="rizado" colorPelo="#1a1a1a" vestido="#ffb3d1" retraso="0.6s" />
            <Persona x={530} piel={PIEL[2]} pelo="corto" colorPelo="#2b1b12" camisa="#d2b8ff" pantalon="#34495e" saluda retraso="0.9s" />
            <Persona x={590} y={272} escala={0.58} piel={PIEL[2]} pelo="largo" colorPelo="#2b1b12" vestido="#9ad8ff" retraso="1.3s" />
        </svg>
    );
}

// En lugar de la foto del equipo con camisetas blancas y gorras.
export function EscenaEquipo() {
    const equipo = [
        { x: 70, piel: PIEL[2], pelo: "corto", saluda: false },
        { x: 140, piel: PIEL[1], pelo: "corto", saluda: true },
        { x: 210, piel: PIEL[3], pelo: "largo", colorPelo: "#1a1a1a", saluda: false },
        { x: 280, piel: PIEL[0], pelo: "corto", saluda: true },
        { x: 350, piel: PIEL[2], pelo: "largo", colorPelo: "#5a3825", saluda: false },
        { x: 420, piel: PIEL[4], pelo: "calvo", saluda: true },
        { x: 490, piel: PIEL[1], pelo: "corto", saluda: false },
        { x: 560, piel: PIEL[3], pelo: "corto", saluda: true },
    ];

    return (
        <svg className="animado" viewBox="0 0 640 300" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Ilustración animada del equipo del ministerio con camisetas blancas y gorras">
            <Fondo id="equipo" cielo={["#dff1ff", "#f4fbff"]} suelo="#9fe8c3" />
            <g transform="translate(170 32)">
                <rect width="300" height="44" rx="10" fill="#ffffff" stroke="#1f7a2e" strokeWidth="2" />
                <text x="150" y="28" textAnchor="middle" fill="#10271f" fontFamily="'Bricolage Grotesque', sans-serif" fontWeight="800" fontSize="16">Semillas de Salvación</text>
            </g>
            {equipo.map((p, i) => (
                <Persona
                    key={p.x}
                    {...p}
                    camisa="#ffffff"
                    pantalon={i % 2 ? "#2d4a7a" : "#34495e"}
                    gorra
                    logo
                    retraso={`${(i * 0.27).toFixed(2)}s`}
                />
            ))}
        </svg>
    );
}
