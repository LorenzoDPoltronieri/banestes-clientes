import { useState } from "react";
import { Link } from "react-router-dom";
import { useDados } from "../context/useDados";
import { formatarCpfCnpj, mascararCpfCnpj, tipoPessoa, nomeExibicao } from "../utils/formatar";
import { simplificarTexto, apenasDigitos, } from "../utils/normalizar";
import { Paginacao } from "../components/paginacao";

const ITENS_POR_PAGINA = 10;

//Pagina inicial
export function ListaClientes() {
    const{clientes, agencias} = useDados();

    //os CPFs começam ocultos; o usuário pode revelar se precisar
    const [mostrarDocumentos, setMostrarDocumentos] = useState(false);
    //Oque o usuario digitou na caixa de busca.
    const[busca, setBusca] = useState("");
    // Página atual da lista (começa na 1)
    const [pagina, setPagina] = useState(1);

    //Simplifica o formato do texto e dos numero para a busca
    const termoTexto = simplificarTexto(busca);
    const termoDigitos = apenasDigitos(busca);

    //
    const clientesFiltrados = clientes.filter((cliente) => {
         // Busca vazia, mostra todos
        if (termoTexto === "") return true;

        //confere o nome ignorando maiusculos e acentos.
        const nomeConfere =
            simplificarTexto(cliente.nome).includes(termoTexto) ||
            simplificarTexto(cliente.nomeSocial ?? "").includes(termoTexto);


    // Confere o CPF/CNPJ só se a busca tiver algum número
        const documentoConfere = termoDigitos !== "" && cliente.cpfCnpj.includes(termoDigitos);

            return nomeConfere || documentoConfere;
});

// Paginaçao: depois de filtrar, mostra so os clientes da pagina atual
const totalPaginas = Math.max(1, Math.ceil(clientesFiltrados.length / ITENS_POR_PAGINA));
// Garante que a página atual existe (ex.: se a busca diminuiu a lista)
const paginaAtual = Math.min(pagina, totalPaginas);
const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
const clientesDaPagina = clientesFiltrados.slice(inicio, inicio + ITENS_POR_PAGINA);
 
// Devolve o nome da agência pelo código, ou um aviso se ela não existir
function nomeDaAgencia(codigo: number): string{
    const agencia = agencias.find((a) => a.codigo === codigo);
    return agencia ? agencia.nome : "Agencia não encontrada";
}

// Texto da contagem no singular ou plural
const textoResultado = 
    clientesFiltrados.length === 1
    ?"1 Cliente Encontrado" : `${clientesFiltrados.length} Clientes encontrados`;



return(
    <section>
            <h1>Clientes</h1>

            {/*campo de busca*/}
            <div className="busca">
                <label htmlFor="busca">Buscar por nome ou CPF/CNPJ</label>
                <input
                id="busca"
                type="search"
                value={busca}
                onChange={(e) => {
                    setBusca(e.target.value);
                    setPagina(1);
                }}
                placeholder="Ex.: Ana ou 111.222.333-44"
                />
            </div>

                    {/* Contagem de resultados + botão para mostrar ou ocultar os CPFs */}
            <div className="barra-lista">
              <p className="contagem" aria-live="polite">
                {textoResultado}
              </p>
              <button
                type="button"
                className="botao-secundario"
                aria-pressed={mostrarDocumentos}
                onClick={() => setMostrarDocumentos((atual) => !atual)}
              >
                {mostrarDocumentos ? "Ocultar CPFs" : "Mostrar CPFs completos"}
              </button>
            </div>

            {clientesFiltrados.length ===0 ? (
                <div className="aviso">
                    <p>Nenhum Cliente encontrado para "{busca}".</p>
                    <button type="button" onClick={() =>{
                        setBusca("");
                        setPagina(1);
                        }}>
                        Limpar busca
                    </button>
                </div>
            ) : (
            <>
        <table className="tabela">
          <caption className="visualmente-oculto">Lista de clientes do banco</caption>
          <thead>
            <tr>
              <th scope="col">Nome</th>
              <th scope="col">CPF/CNPJ</th>
              <th scope="col">Tipo</th>
              <th scope="col">Agência</th>
              <th scope="col">Ações</th>
            </tr>
          </thead>
          <tbody>
            {clientesDaPagina.map((cliente) => (
              <tr key={cliente.id}>
                <td data-rotulo="Nome">{nomeExibicao(cliente)}</td>
                <td data-rotulo="CPF/CNPJ">{mostrarDocumentos  ? formatarCpfCnpj(cliente.cpfCnpj)  : mascararCpfCnpj(cliente.cpfCnpj)}</td>
                <td data-rotulo="Tipo">{tipoPessoa(cliente.cpfCnpj)}</td>
                <td data-rotulo="Agencia">{nomeDaAgencia(cliente.codigoAgencia)}</td>
                <td data-rotulo="Ações">
                  <Link
                    to={`/clientes/${cliente.id}`}
                    aria-label={`Ver detalhes de ${nomeExibicao(cliente)}`}
                  >
                    Ver detalhes
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <Paginacao
            paginaAtual={paginaAtual}
            totalPaginas={totalPaginas}
            aoMudarPagina={setPagina}
        />
      </>



      )}
    </section>
  );
}