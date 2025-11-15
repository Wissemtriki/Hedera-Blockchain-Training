const {
    TokenCreateTransaction,
    Client,
    TokenType,
    PrivateKey,
    TokenSupplyType, 
    TransferTransaction, 
    AccountId
  } = require('@hashgraph/sdk');
  const operatorConfig = require('./operator.json');
  
  // Create Fungible Token
  async function createToken() {
    // Token Creation Implementation goes here..
    // return tokenId.toString();
    const client = Client.forTestnet();
    const operatorPrivKey = PrivateKey.fromString(operatorConfig.privateKey);
    const operatorAccountId = operatorConfig.accountId;
    client.setOperator(operatorAccountId,operatorPrivKey);
    const tx = await new TokenCreateTransaction()
    .setTreasuryAccountId(client.operatorAccountId)
    .setAdminKey(operatorPrivKey.publicKey)
    .setTokenName("SuperTokenHedera")
    .setTokenSymbol("STH")
    .setDecimals(2)
    .setInitialSupply(Number(35050))
    .setSupplyType(TokenSupplyType.Finite)
    .setTokenType(TokenType.FungibleCommon)
    .setMaxSupply(Number(50000))
    .freezeWith(client)
    .sign(operatorPrivKey);
    const ta = await tx.execute(client);
    const txR = await ta.getReceipt(client);
    return txR.tokenId.toString();
  
  
  }
  
  // Send Token
  async function sendToken() {
    const tokenID = await createToken();
     const client = Client.forTestnet();
    const operatorPrivKey = PrivateKey.fromString(operatorConfig.privateKey);
    const operatorAccountId = AccountId.fromString(operatorConfig.accountId);
    client.setOperator(operatorAccountId,operatorPrivKey);
    const resp = await new TransferTransaction()
    .addTokenTransfer(tokenID,operatorAccountId,-2550)
    .addTokenTransfer(tokenID,AccountId.fromString("0.0.5485"),2550)
    .freezeWith(client)
    .sign(operatorPrivKey)
    const ta = await resp.execute(client);
  
  
      const txR = await ta.getReceipt(client);
       
     return txR.tokenId.toString();
    // return transactionId of transferTransaction in string format..
  }
  
  module.exports = { createToken, sendToken };