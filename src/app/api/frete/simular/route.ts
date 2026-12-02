// Simulação de frete da página do produto e do carrinho: o cliente só digita o CEP.
// Funciona mesmo com o pagamento no site desligado e com produto sem preço (só precisa de fornecedor, peso e medidas).
import { NextResponse } from "next/server";
import { cotacaoPublica, cotarCarrinho, ErroCheckout, ErroFrete, lerCep, validarCarrinho } from "@/lib/checkout";
import { freteConfigurado } from "@/lib/frete/melhorenvio";

export async function POST(req: Request) {
  if (!freteConfigurado) {
    return NextResponse.json({ erro: "Cálculo de frete indisponível no momento. Fale com a gente no WhatsApp." }, { status: 503 });
  }
  try {
    const corpo = await req.json();
    const itens = await validarCarrinho(corpo?.itens, { exigirPreco: false });
    const cep = lerCep(corpo?.cep);
    return NextResponse.json({ pacotes: cotacaoPublica(await cotarCarrinho(itens, cep)) });
  } catch (e) {
    if (e instanceof ErroCheckout || e instanceof ErroFrete) return NextResponse.json({ erro: e.message }, { status: 400 });
    console.error(e);
    // TEMPORÁRIO (02/12/2026): detalhe do erro para diagnóstico; remover depois
    const detalhe = String(e instanceof Error ? e.message : e).replace(/Bearer\s+\S+/g, "").slice(0, 200);
    return NextResponse.json({ erro: "Não consegui calcular o frete agora. Tente de novo ou fale no WhatsApp.", detalhe }, { status: 502 });
  }
}
