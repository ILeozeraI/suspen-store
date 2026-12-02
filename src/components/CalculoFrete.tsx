"use client";
// Calculadora de frete da página do produto e do carrinho: o cliente digita o CEP e vê prazo e preço de cada envio.
// O frete embutido no preço do kit aparece como "Grátis" (ver lib/frete/pacotes.ts).

import { useEffect, useState } from "react";
import { formatarPreco } from "@/data/produtos";

type Opcao = { id: number; nome: string; transportadora: string; prazo: number; preco: number };
type Pacote = { id: string; titulo: string; origem: string; itens: string[]; opcoes: Opcao[] };

const CHAVE_CEP = "suspen-cep-frete";
const mascara = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
};

export function CalculoFrete({ itens }: { itens: { slug: string; quantidade: number }[] }) {
  const [cep, setCep] = useState("");
  const [pacotes, setPacotes] = useState<Pacote[] | null>(null);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(CHAVE_CEP);
      if (salvo) setCep(mascara(salvo));
    } catch {}
  }, []);

  // Se o carrinho mudar, a cotação antiga deixa de valer
  const chaveItens = itens.map((i) => `${i.slug}:${i.quantidade}`).join("|");
  useEffect(() => setPacotes(null), [chaveItens]);

  async function calcular(e: React.FormEvent) {
    e.preventDefault();
    const numeros = cep.replace(/\D/g, "");
    if (numeros.length !== 8) return setErro("Digite os 8 números do CEP.");
    setErro("");
    setCarregando(true);
    try {
      localStorage.setItem(CHAVE_CEP, numeros);
    } catch {}
    try {
      const r = await fetch("/api/frete/simular", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cep: numeros, itens }),
      });
      const d = await r.json();
      if (!r.ok) {
        setPacotes(null);
        setErro(d.erro ?? "Não consegui calcular o frete agora.");
      } else setPacotes(d.pacotes);
    } catch {
      setErro("Sem conexão. Tente de novo.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="calc-frete">
      <form onSubmit={calcular} className="calc-frete__form">
        <label htmlFor="calc-frete-cep">Calcular frete e prazo</label>
        <div>
          <input
            id="calc-frete-cep"
            value={cep}
            onChange={(e) => setCep(mascara(e.target.value))}
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="00000-000"
          />
          <button type="submit" className="btn btn--escuro" disabled={carregando}>
            {carregando ? "Calculando..." : "Calcular"}
          </button>
        </div>
        <a href="https://buscacepinter.correios.com.br/app/endereco/index.php" target="_blank" rel="noopener">
          Não sei meu CEP
        </a>
      </form>

      {erro && <p className="calc-frete__erro" role="alert">{erro}</p>}

      {pacotes?.map((p) => (
        <div key={p.id} className="calc-frete__pacote">
          {pacotes.length > 1 && (
            <strong>
              {p.titulo}: {p.itens.join(", ")}
            </strong>
          )}
          <ul>
            {p.opcoes.map((o) => (
              <li key={o.id}>
                <span>
                  <b>{o.nome}</b>
                  {o.transportadora && <small> {o.transportadora}</small>}
                  <small className="calc-frete__prazo">
                    Chega em até {o.prazo} {o.prazo === 1 ? "dia útil" : "dias úteis"} depois do envio
                  </small>
                </span>
                <b className={o.preco === 0 ? "calc-frete__gratis" : ""}>{o.preco === 0 ? "Grátis" : formatarPreco(o.preco)}</b>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
