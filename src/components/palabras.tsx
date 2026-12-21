import { palabras } from "../config/worlds"
import { useState, useRef, useEffect } from "react"
import type { KeyboardEvent } from "react"
import "../style/palabras.css"

type FocusTarget = {
    fila: number
    columna: number
}

type Color = "" | "green" | "orange" | "gray"

export const CuadroPalabras = () => {

    // Seleccionar palabra aleatoria
    const [palabra, setPalabra] = useState<string>(() => {
        const selector = Math.floor(Math.random() * palabras.length)
        return palabras[selector].toLowerCase()
    })

    // Intentos
    const [intentos, setIntentos] = useState<string[][]>(() =>
        Array.from({ length: 5 }, () => Array(palabra.length).fill(""))
    )

    // Colores
    const [colores, setColores] = useState<Color[][]>(() =>
        Array.from({ length: 5 }, () => Array(palabra.length).fill(""))
    )

    const [intentoActual, setIntentoActual] = useState<number>(0)
    const [terminado, setTerminado] = useState<boolean>(false)
    const [resultado, setResultado] = useState<string>("")

    // Referencias de los inputs
    const inputsRef = useRef<(HTMLInputElement | null)[]>([])

    // Control del foco
    const [focusTarget, setFocusTarget] = useState<FocusTarget | null>(null)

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
    const comprobarIntento = (filaActual: string[]) => {

        const respuesta = filaActual.join("")

        const resultadoColores: Color[] = Array(palabra.length).fill("")

        const letrasRestantes: (string | null)[] = palabra.split("")

        // Primera pasada: coincidencias exactas
        for (let i = 0; i < palabra.length; i++) {

            if (respuesta[i] === palabra[i]) {

                resultadoColores[i] = "green"
                letrasRestantes[i] = null
            }
        }

        // Segunda pasada: letras en otra posición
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

        // Guardar colores
        const nuevosColores = [...colores]

        nuevosColores[intentoActual] = resultadoColores

        setColores(nuevosColores)

        // Comprobar si ganó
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
    const ingresarLetra = (valor: string, index: number) => {

        if (terminado) return

        const nuevoIntento = [...intentos]

        nuevoIntento[intentoActual] = [
            ...nuevoIntento[intentoActual]
        ]

        nuevoIntento[intentoActual][index] = valor.toLowerCase()

        setIntentos(nuevoIntento)

        const filaActual = nuevoIntento[intentoActual]

        // Comprobar si la fila está completa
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
    const borrarLetra = (index: number) => {

        if (terminado) return

        const nuevoIntento = [...intentos]

        nuevoIntento[intentoActual] = [
            ...nuevoIntento[intentoActual]
        ]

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
    const manejarTecladoFisico = (
        e: KeyboardEvent<HTMLInputElement>,
        index: number
    ) => {

        if (terminado) return

        // Navegación izquierda y derecha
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

        // Borrar
        if (e.key === "Backspace") {

            e.preventDefault()

            borrarLetra(index)

            return
        }

        // Ingresar letras
        if (/^[a-zñáéíóúü]$/i.test(e.key)) {

            e.preventDefault()

            ingresarLetra(e.key.toLowerCase(), index)
        }
    }

    // Teclado virtual
    const manejarTecladoVirtual = (letra: string) => {

        if (terminado) return

        const fila = intentos[intentoActual]

        // Borrar
        if (letra === "BORRAR") {

            const ultimaPosicion = fila.reduce(
                (ultima, valor, i) => valor !== "" ? i : ultima,
                -1
            )

            if (ultimaPosicion !== -1) {

                borrarLetra(ultimaPosicion)

            } else if (fila.length > 0) {

                setFocusTarget({
                    fila: intentoActual,
                    columna: 0
                })
            }

            return
        }

        // Buscar primera casilla vacía
        const posicion = fila.findIndex(valor => valor === "")

        if (posicion !== -1) {

            ingresarLetra(letra.toLowerCase(), posicion)
        }
    }

    // Nueva partida
    const siguientePartida = () => {

        let nuevaPalabra = palabra

        // Evitar repetir la palabra anterior
        while (palabras.length > 1 && nuevaPalabra === palabra) {

            const selector = Math.floor(Math.random() * palabras.length)

            nuevaPalabra = palabras[selector].toLowerCase()
        }

        setPalabra(nuevaPalabra)

        setIntentos(
            Array.from(
                { length: 5 },
                () => Array(nuevaPalabra.length).fill("")
            )
        )

        setColores(
            Array.from(
                { length: 5 },
                () => Array(nuevaPalabra.length).fill("")
            )
        )

        setIntentoActual(0)
        setTerminado(false)
        setResultado("")

        inputsRef.current = []

        setFocusTarget({
            fila: 0,
            columna: 0
        })
    }

    // Filas del teclado
    const filasTeclado = [
        "qwertyuiop",
        "asdfghjkl",
        "zxcvbnm"
    ]

    return (

        <div className="palabras-container">

            <h2>Adivina la palabra</h2>

            {/* TABLERO */}
            <div className="palabras-tablero">

                {intentos.map((fila, indexFila) => (

                    <div
                        key={indexFila}
                        className="palabras-fila"
                    >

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

                                    if (
                                        !terminado &&
                                        indexFila === intentoActual
                                    ) {

                                        setFocusTarget({
                                            fila: indexFila,
                                            columna: indexLetra
                                        })
                                    }
                                }}

                                autoComplete="off"
                            />

                        ))}

                    </div>

                ))}

            </div>

            {/* TECLADO VIRTUAL */}
            <div className="teclado-virtual">

                {filasTeclado.map((fila, index) => (

                    <div
                        className="teclado-fila"
                        key={index}
                    >

                        {fila.split("").map(letra => (

                            <button
                                key={letra}
                                type="button"
                                className="tecla"
                                disabled={terminado}
                                onClick={() =>
                                    manejarTecladoVirtual(letra)
                                }
                            >
                                {letra.toUpperCase()}
                            </button>

                        ))}

                    </div>

                ))}

                {/* TECLA BORRAR */}
                <div className="teclado-fila">

                    <button
                        type="button"
                        className="tecla tecla-borrar"
                        disabled={terminado}
                        onClick={() =>
                            manejarTecladoVirtual("BORRAR")
                        }
                    >
                        ⌫ BORRAR
                    </button>

                </div>

            </div>

            {/* RESULTADO */}
            {resultado && (

                <h3 className="palabras-resultado">
                    {resultado}
                </h3>

            )}

            {/* NUEVA PARTIDA */}
            {terminado && (

                <button
                    type="button"
                    className="palabras-boton"
                    onClick={siguientePartida}
                >
                    Siguiente partida
                </button>

            )}

        </div>
    )
}
