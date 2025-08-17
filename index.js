import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import { createMint, getOrCreateAssociatedTokenAccount, mintTo } from "@solana/spl-token";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const connection = new Connection(process.env.RPC_URL, "confirmed");
const payer = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(process.env.PRIVATE_KEY)));

app.post("/launch", async (req, res) => {
  try {
    const { name, symbol, supply, owner } = req.body;

    // 1️⃣ Mint SPL token
    const mint = await createMint(connection, payer, payer.publicKey, null, 9);

    // 2️⃣ Create owner token account
    const ownerTokenAccount = await getOrCreateAssociatedTokenAccount(
      connection, payer, mint, new PublicKey(owner)
    );

    // 3️⃣ Mint tokens to owner
    await mintTo(connection, payer, mint, ownerTokenAccount.address, payer, Number(supply) * 1e9);

    // 4️⃣ Raydium pool creation placeholder
    const poolAddress = "RaydiumPoolAddressPlaceholder";

    res.json({
      mint: mint.toBase58(),
      pool: poolAddress
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
