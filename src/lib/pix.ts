// Geração do BR Code (padrão EMV® do Banco Central) — 100% no cliente.
// Valor livre: o doador escolhe quanto pagar no app do banco.

export const PIX_CONFIG = {
  chave: "54729358000189", // CPF/CNPJ, somente números
  nome: "Cleiton Becker Pereira", // máx. 25 caracteres
  cidade: "PORTO ALEGRE", // máx. 15 caracteres
}

// Normaliza texto: remove acentos, força MAIÚSCULAS e limita o tamanho.
function normalize(str: string, max: number) {
  return str
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // remove acentos
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, "") // mantém só letras/números/espaço
    .trim()
    .slice(0, max)
}

// Monta um campo TLV: id (2) + tamanho (2) + valor.
function tlv(id: string, value: string) {
  return id + String(value.length).padStart(2, "0") + value
}

// CRC16-CCITT-FALSE: polinômio 0x1021, inicial 0xFFFF.
function crc16(payload: string) {
  let crc = 0xffff
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8
    for (let b = 0; b < 8; b++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1
      crc &= 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0")
}

// Chave Pix apenas com dígitos.
export const PIX_KEY = PIX_CONFIG.chave.replace(/\D/g, "")

// Constrói o payload completo do Pix (valor livre — sem campo 54).
export function buildPixPayload(cfg = PIX_CONFIG) {
  const chave = cfg.chave.replace(/\D/g, "")

  // Campo 26 — Merchant Account Information (Pix)
  const merchant = tlv("00", "br.gov.bcb.pix") + tlv("01", chave)

  let payload =
    tlv("00", "01") + // Payload Format Indicator
    tlv("26", merchant) + // Merchant Account Info (Pix)
    tlv("52", "0000") + // Merchant Category Code
    tlv("53", "986") + // Moeda (BRL)
    tlv("58", "BR") + // País
    tlv("59", normalize(cfg.nome, 25)) + // Nome do recebedor
    tlv("60", normalize(cfg.cidade, 15)) + // Cidade
    tlv("62", tlv("05", "***")) // Additional Data (txid livre)

  payload += "6304" // CRC: id + tamanho, antes do cálculo
  return payload + crc16(payload) // CRC calculado sobre tudo, incl. "6304"
}

export const PIX_PAYLOAD = buildPixPayload()
