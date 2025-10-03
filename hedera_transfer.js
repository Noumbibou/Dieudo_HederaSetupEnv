// Import of Hedera librairies 
const {
    Client,
    PrivateKey,
    Hbar,
    AccountId,
    AccountCreateTransaction,
    AccountBalanceQuery,
    AccountInfoQuery,
    TransferTransaction

} = require("@hashgraph/sdk");

require("dotenv").config();

async function main() {
    const myAccountId = process.env.MY_ACCOUNT_ID;
    const myPrivateKey = process.env.MY_PRIVATE_KEY;

    if (!myAccountId || !myPrivateKey) {
        throw new Error("Add MY_ACCOUNT_ID et MY_PRIVATE_KEY dans ton fichier .env");
    }

    const client = Client.forTestnet();
    client.setOperator(myAccountId, myPrivateKey);

    // 4 : Créer un compte Alice avec 1 hbar
    const aliceKey = PrivateKey.generateED25519();
    const aliceAccountTx = await new AccountCreateTransaction()
        .setKey(aliceKey.publicKey)
        .setInitialBalance(new Hbar(1))
        .execute(client);
    const aliceAccountReceipt = await aliceAccountTx.getReceipt(client);
    const aliceId = aliceAccountReceipt.accountId;
    console.log(`Alice account créé : ${aliceId.toString()}`);

    //  5 : Vérifier solde Alice
    let balanceCheckAlice = await new AccountBalanceQuery()
        .setAccountId(aliceId)
        .execute(client);
    console.log(` Solde Alice : ${balanceCheckAlice.hbars.toString()}`);

    // 6 : Créer un compte Bob avec 1 hbar
    const bobKey = PrivateKey.generateED25519();
    const bobAccountTx = await new AccountCreateTransaction()
        .setKey(bobKey.publicKey)
        .setInitialBalance(new Hbar(1))
        .execute(client);
    const bobAccountReceipt = await bobAccountTx.getReceipt(client);
    const bobId = bobAccountReceipt.accountId;
    console.log(`Bob account créé : ${bobId.toString()}`);

    //  7 : Vérifier solde Bob
    let balanceCheckBob = await new AccountBalanceQuery()
        .setAccountId(bobId)
        .execute(client);
    console.log(`Solde Bob : ${balanceCheckBob.hbars.toString()}`);

    // 8 : Envoyer 1 tinybar de Alice vers Bob
    const sendTx = await new TransferTransaction()
        .addHbarTransfer(aliceId, new Hbar(-0.00000001)) // -1 tinybar
        .addHbarTransfer(bobId, new Hbar(0.00000001))    // +1 tinybar
        .freezeWith(client)
        .sign(aliceKey);

    const sendSubmit = await sendTx.execute(client);
    await sendSubmit.getReceipt(client);
    console.log(`1 tinybar envoyé de Alice vers Bob !`);

    // 9 : Vérifier les soldes après transfert
    balanceCheckAlice = await new AccountBalanceQuery().setAccountId(aliceId).execute(client);
    balanceCheckBob = await new AccountBalanceQuery().setAccountId(bobId).execute(client);

    console.log(`Nouveau solde Alice : ${balanceCheckAlice.hbars.toString()}`);
    console.log(`Nouveau solde Bob : ${balanceCheckBob.hbars.toString()}`);
}

main();
