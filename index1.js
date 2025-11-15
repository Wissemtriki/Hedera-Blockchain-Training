const {Client,TokenCreateTransaction,TokenType,AccountId,PrivateKey,TokenSupplyType,Hbar} = require('@hashgraph/sdk');



// Task 1
async function createToken() {
    // Token Creation Implementation goes here..
    // return tokenId.toString();
    const client = Client.forTestnet();
    const operatorPrivKey = PrivateKey.fromString("3030020100300706052b8104000a0422042091336cf4a356ab76d7c98576a93233ab4ec7372ea22aef90c4de7b70a9fcbd88");
    const operatorAccountId = "0.0.574868";
    client.setOperator(operatorAccountId,operatorPrivKey);
    const tx = await new TokenCreateTransaction()
    .setTreasuryAccountId(operatorAccountId)
    .setAdminKey(operatorPrivKey.publicKey)
  
    .setTokenName("SuperTokenHedera")
    .setTokenSymbol("STH")
    .setDecimals(2)
  
    .setInitialSupply(35050)
  
    .setSupplyType(TokenSupplyType.Finite)
  
    .setTokenType(TokenType.FungibleCommon)
    .setMaxSupply(50000)
  
    .setSupplyKey(operatorPrivKey.publicKey)
  
    .freezeWith(client)
    .sign(operatorPrivKey);
    
    const ta = await tx.execute(client);
     console.log(ta)
    const txR = await ta.getReceipt(client);
    console.log(Number(txR.tokenId.shard))
    console.log(Number(txR.tokenId.realm))
    console.log(Number(txR.tokenId.num))
    return ta;
  
  
  }


  createToken();