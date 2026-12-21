import { palabras } from "../config/worlds"
import { useState, useRef, useEffect } from "react"
import "../style/palabras.css"

export const CuadroPalabras = () => {

    const [palabra, setPalabra] = useState(() => {
        const selector = Math.floor(Math.random() * palabras.length)
        return palabras[selector].toLowerCase()
    })

    const [intentos, setIntentos] = useState(
        Array.from({ length: 5 }, () => Array(palabra.length).fill(""))
    )

    const [colores, setColores] = useState(
        Array.from({ length: 5 }, () => Array(palabra.length).fill(""))
    )

    const [intentoActual, setIntentoActual] = useState(0)
    const [terminado, setTerminado] = useState(false)
    const [resultado, setResultado] = useState("")

    const inputsRef = useRef([])
    const [focusTarget, setFocusTarget] = useState(null)

    useEffect(() => {
        if (focusTarget !== null) {
            const { fila, columna } = focusTarget

            inputsRef.current[
                fila * palabra.length + columna
            ]?.focus()

            setFocusTarget(null)
        }
    }, [focusTarget, palabra])

    // Comprobar una fila completa
    const comprobarIntento = (filaActual) => {

        const respuesta = filaActual.join("")
        const resultadoColores = Array(palabra.length).fill("")
        const letrasRestantes = palabra.split("")

        for (let i = 0; i < palabra.length; i++) {
            if (respuesta[i] === palabra[i]) {
                resultadoColores[i] = "green"
                letrasRestantes[i] = null
            }
        }

        for (let i = 0; i < palabra.length; i++) {

            if (resultadoColores[i] === "green") continue

            const posicion = letrasRestantes.indexOf(respuesta[i])

            if (posicion !== -1) {
                resultadoColores[i] = "orange"
                letrasRestantes[posicion] = null
            } else {
                resultadoColores[i] = "gray"
            }
        }

        const nuevosColores = [...colores]
        nuevosColores[intentoActual] = resultadoColores
        setColores(nuevosColores)

        if (respuesta === palabra) {
            setResultado("¡Felicidades! Adivinaste la palabra.")
            setTerminado(true)

        } else if (intentoActual === 4) {
            setResultado(
                `¡Perdiste! La palabra correcta era: ${palabra.toUpperCase()}`
            )
            setTerminado(true)

        } else {
            setIntentoActual(prev => prev + 1)

            setFocusTarget({
                fila: intentoActual + 1,
                columna: 0
            })
        }
    }

    // Escribir una letra
    const ingresarLetra = (valor, index) => {

        if (terminado) return

        const nuevoIntento = [...intentos]
        nuevoIntento[intentoActual] = [...nuevoIntento[intentoActual]]

        nuevoIntento[intentoActual][index] = valor

        setIntentos(nuevoIntento)

        const filaActual = nuevoIntento[intentoActual]

        if (filaActual.every(letra => letra !== "")) {
            comprobarIntento(filaActual)
        } else if (index < palabra.length - 1) {
            setFocusTarget({
                fila: intentoActual,
                columna: index + 1
            })
        }
    }

    // Borrar letra
    const borrarLetra = (index) => {

        if (terminado) return

        const nuevoIntento = [...intentos]
        nuevoIntento[intentoActual] = [...nuevoIntento[intentoActual]]

        if (nuevoIntento[intentoActual][index] !== "") {

            nuevoIntento[intentoActual][index] = ""
            setIntentos(nuevoIntento)

            setFocusTarget({
                fila: intentoActual,
                columna: index
            })

        } else if (index > 0) {

            nuevoIntento[intentoActual][index - 1] = ""
            setIntentos(nuevoIntento)

            setFocusTarget({
                fila: intentoActual,
                columna: index - 1
            })
        }
    }

    // Teclado físico
    const manejarTecladoFisico = (e, index) => {

        if (terminado) return

        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault()

            const nuevaColumna = e.key === "ArrowLeft"
                ? Math.max(0, index - 1)
                : Math.min(palabra.length - 1, index + 1)

            setFocusTarget({
                fila: intentoActual,
                columna: nuevaColumna
            })

            return
        }

        if (e.key === "Backspace") {
            e.preventDefault()
            borrarLetra(index)
            return
        }

        if (/^[a-zñ]$/i.test(e.key)) {
            e.preventDefault()
            ingresarLetra(e.key.toLowerCase(), index)
        }
    }

    // Teclado virtual
    const manejarTecladoVirtual = (letra) => {

        if (terminado) return

        const fila = intentos[intentoActual]

        if (letra === "BORRAR") {
            const ultimaPosicion = fila.reduce(
                (ultima, valor, i) => valor !== "" ? i : ultima,
                -1
            )

            if (ultimaPosicion !== -1) {
                borrarLetra(ultimaPosicion)
            }

            return
        }

        const posicion = fila.findIndex(valor => valor === "")

        if (posicion !== -1) {
            ingresarLetra(letra.toLowerCase(), posicion)
        }
    }

    // Nueva partida
    const siguientePartida = () => {

        let nuevaPalabra = palabra

        while (palabras.length > 1 && nuevaPalabra === palabra) {
            const selector = Math.floor(Math.random() * palabras.length)
            nuevaPalabra = palabras[selector].toLowerCase()
        }

        setPalabra(nuevaPalabra)

        setIntentos(
            Array.from({ length: 5 }, () => Array(nuevaPalabra.length).fill(""))
        )

        setColores(
            Array.from({ length: 5 }, () => Array(nuevaPalabra.length).fill(""))
        )

        setIntentoActual(0)
        setTerminado(false)
        setResultado("")
        inputsRef.current = []

        setFocusTarget({ fila: 0, columna: 0 })
    }

    const filasTeclado = ["qwertyuiop", "asdfghjkl", "zxcvbnm"]

    return (
        <div className="palabras-container">

            <div className="palabras-tablero">

                {intentos.map((fila, indexFila) => (

                    <div key={indexFila} className="palabras-fila">

                        {fila.map((letra, indexLetra) => (

                            <input
                                key={indexLetra}

                                ref={el => {
                                    inputsRef.current[
                                        indexFila * palabra.length + indexLetra
                                    ] = el
                                }}

                                className={`palabras-casilla ${colores[indexFila][indexLetra]}`}

                                type="text"
                                value={letra.toUpperCase()}
                                readOnly

                                disabled={
                                    indexFila !== intentoActual || terminado
                                }

                                onKeyDown={e =>
                                    manejarTecladoFisico(e, indexLetra)
                                }

                                onClick={() => {
                                    if (!terminado && indexFila === intentoActual) {
                                        setFocusTarget({
                                            fila: indexFila,
                                            columna: indexLetra
                                        })
                                    }
                                }}
                            />

                        ))}

                    </div>

                ))}

            </div>

            {/* TECLADO VIRTUAL */}
            <div className="teclado-virtual">

                {filasTeclado.map((fila, index) => (

                    <div className="teclado-fila" key={index}>

                        {fila.split("").map(letra => (

                            <button
                                key={letra}
                                className="tecla"
                                disabled={terminado}
                                onClick={() => manejarTecladoVirtual(letra)}
                            >
                                {letra.toUpperCase()}
                            </button>

                        ))}

                    </div>

                ))}

                <div className="teclado-fila">

                    <button
                        className="tecla tecla-borrar"
                        disabled={terminado}
                        onClick={() => manejarTecladoVirtual("BORRAR")}
                    >
                        ⌫
                    </button>

                </div>

            </div>

            {resultado && (
                <h3 className="palabras-resultado">
                    {resultado}
                </h3>
            )}

            {terminado && (
                <button
                    className="palabras-boton"
                    onClick={siguientePartida}
                >
                    Siguiente partida
                </button>
            )}

        </div>
    )
}
