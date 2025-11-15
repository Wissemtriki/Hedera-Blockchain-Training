//@Author Hatem Azaiez 
const {
    Client,
    TopicCreateTransaction,
    TopicUpdateTransaction,
    TokenFeeScheduleUpdateTransaction,
    TopicMessageSubmitTransaction,
    TopicInfoQuery,
    ContractFunctionParameters,
    ContractExecuteTransaction,
    ContractCallQuery,
    PrivateKey,
    TransferTransaction,
    ContractCreateFlow,
    AccountCreateTransaction,
    TokenCreateTransaction,
    AccountBalanceQuery,
    TokenType,
    CustomRoyaltyFee,
    TokenAssociateTransaction,
    TokenInfoQuery,
    TokenMintTransaction,
    TokenUpdateTransaction,
    Hbar
} = require("@hashgraph/sdk");
require('dotenv').config();
const fs = require("fs");

// Read the compiled contract bytecode and ABI
const contractData = fs.readFileSync("HelloHedera.json", "utf-8");
const { bytecode, abi } = JSON.parse(contractData);
async function Exer1() {
    // Set up the client
    const myAccountId = process.env.MY_ACCOUNT_ID;
    const myPrivateKey = process.env.MY_PRIVATE_KEY;

    if (!myAccountId || !myPrivateKey) {
        throw new Error("Environment variables MY_ACCOUNT_ID and MY_PRIVATE_KEY must be present");
    }

    const client = Client.forTestnet()
    client.setOperator(myAccountId, myPrivateKey);

    //Create keys
    const adminKey = PrivateKey.generate();
    const submitKey = PrivateKey.generate();
    
    // Create a new topic
    let transaction = await new TopicCreateTransaction()
    .setAdminKey(adminKey)
    .setSubmitKey(submitKey)
    .setTopicMemo("Hello World")
    .freezeWith(client);
    
    //sign & execute
    const sign1 = await transaction.sign(adminKey);
    const sign2= await sign1.sign(submitKey);
    const txId = await sign2.execute(client);

    const receipt = await txId.getReceipt(client);
    const topicId = receipt.topicId;
    console.log(topicId);

     // Query the topic info 
     const topicInfo = await new TopicInfoQuery()
     .setTopicId(topicId)
     .execute(client);
     
     console.log("Topic Memo:", topicInfo.topicMemo);


    // Update the topic memo
    let updateTransaction= await new TopicUpdateTransaction()
        .setTopicId(topicId)
        .setTopicMemo("Bonjour Monde")
        .freezeWith(client);
    
    //sign & execute
    const sign3 = await updateTransaction.sign(adminKey);
    const sign4= await sign3.sign(submitKey);
    const txId1 = await sign4.execute(client);

    // Query the topic info 2
    const topicInfo2 = await new TopicInfoQuery()
        .setTopicId(topicId)
        .execute(client);

    console.log("Updated Topic Info:");
    console.log("Topic Memo:", topicInfo2.topicMemo);

    // Submit a message to the topic
    const messageTransactionId = await new TopicMessageSubmitTransaction()
        .setTopicId(topicId)
        .setMessage("Hello, Fam!")
        .execute(client);

    console.log("Message transaction ID:", messageTransactionId);
    console.log("Message published:", "Hello, Hedera!");
}

async function createEx2 () {
    const myAccountId = process.env.MY_ACCOUNT_ID;
    const myPrivateKey = process.env.MY_PRIVATE_KEY;

    if (!myAccountId || !myPrivateKey) {
        throw new Error("Environment variables MY_ACCOUNT_ID and MY_PRIVATE_KEY must be present");
    }

    const client = Client.forTestnet()
    client.setOperator(myAccountId, myPrivateKey);
    const privateKey1 = PrivateKey.generate();
  const publicKey1 = privateKey1.publicKey;
  
  const privateKey2 = PrivateKey.generate();
  const publicKey2 = privateKey2.publicKey;

  const transaction = await new AccountCreateTransaction()
    .setKey(publicKey1)
    .setInitialBalance(Hbar.from(1)) // Set the initial balance (in tinybars) for the new account
    .execute(client);

  const receipt = await transaction.getReceipt(client);
  const accountId1 = receipt.accountId;

  console.log("Account 1 created with account ID:", accountId1.toString());
  console.log("Account 1 private key:", privateKey1.toString());

  const transaction2 = await new AccountCreateTransaction()
    .setKey(publicKey2)
    .setInitialBalance(Hbar.fromTinybars(1000)) // Set the initial balance (in tinybars) for the new account
    .execute(client);

  const receipt2 = await transaction2.getReceipt(client);
  const accountId2 = receipt2.accountId;

  console.log("Account 2 created with account ID:", accountId2.toString());
  console.log("Account 2 private key:", privateKey2.toString());


  const royaltyFee = new CustomRoyaltyFee()
    .setNumerator(5) 
    .setDenominator(100)
    .setFeeCollectorAccountId(accountId1);



    const customFeeSchedule = [royaltyFee];


  const nftCollection = await new TokenCreateTransaction()
  .setTokenName("My NFT")
  .setTokenSymbol("MNFT")
  .setTreasuryAccountId(myAccountId)
  .setTokenType(TokenType.NonFungibleUnique)
  .setCustomFees(customFeeSchedule)
  .setTokenMemo("This is my NFT collection.") // Add a memo
  .setAdminKey(privateKey1.publicKey)
  .setSupplyKey(privateKey2.publicKey)
  .setFeeScheduleKey(privateKey1.publicKey)
  .setMaxTransactionFee(100000)
  .freezeWith(client);
  const operatorSignature = await nftCollection.sign(privateKey1);
  const transactionCreateNFT = await operatorSignature.execute(client);
  const receiptNFTCreate = await transactionCreateNFT.getReceipt(client);
  console.log("******* CREATE NEW NFT  **********")

  await displayNFTINFO(client,receiptNFTCreate.tokenId);
  console.log("***********************************")
  const newMemo ="New MEMO"

  const tokenUpdateTransaction = new TokenUpdateTransaction()
  .setTokenId(receiptNFTCreate.tokenId)
  .setTokenMemo(newMemo)
  .freezeWith(client);


// Sign and execute the token update transaction
  const operatorSignatureUpNFT = await tokenUpdateTransaction.sign(privateKey1);
  const transactionUPDATENFT = await operatorSignatureUpNFT.execute(client);
  const receiptNFTUPDATE = await transactionUPDATENFT.getReceipt(client);

console.log("******* Update NFT MEMO **********")
await displayNFTINFO(client,receiptNFTCreate.tokenId);
console.log("***********************************")
console.log("******* MINT NFT **********")

await MintNFT(client,receiptNFTCreate.tokenId,privateKey2,accountId1)
console.log("***********************************")
// console.log("******* account A associate NFT **********")
// await TokeAssociation(client,receiptNFTCreate.tokenId,accountId1,privateKey1);
// console.log("***********************************")

console.log("******* account B associate NFT **********")
await TokeAssociation(client,receiptNFTCreate.tokenId,accountId2,privateKey2);
console.log("***********************************")
console.log("******* Transfer NFT **********")
const privOperator = PrivateKey.fromString(myPrivateKey)
await TransferNFT(client,receiptNFTCreate.tokenId,myAccountId,accountId2,privOperator,1);
console.log("***********************************")
console.log("******* Account principal balance **********")
await displayAccountBalance(client,myAccountId);
console.log("***********************************")
console.log("******* Account A balance **********")
await displayAccountBalance(client,accountId1);
console.log("***********************************")
console.log("******* Account B balance **********")
await displayAccountBalance(client,accountId2);
console.log("***********************************")

console.log("******* Update Royality fees **********")
await updateRoyalityFeesToken(client,receiptNFTCreate.tokenId,accountId1,privateKey1);
console.log("***********************************")
console.log("******* MINT 2 NFT **********")

await MintNFT(client,receiptNFTCreate.tokenId,privateKey2,accountId1)
console.log("***********************************")
console.log("******* account B associate NFT **********")
await TokeAssociation(client,receiptNFTCreate.tokenId,accountId1,privateKey1);
console.log("***********************************")
console.log("******* Transfer NFT **********")
await TransferNFT(client,receiptNFTCreate.tokenId,myAccountId,accountId1,privOperator,2);
console.log("***********************************")
console.log("******* Account principal balance **********")
await displayAccountBalance(client,myAccountId);
console.log("***********************************")
console.log("******* Account A balance **********")
await displayAccountBalance(client,accountId1);
console.log("***********************************")
console.log("******* Account B balance **********")
await displayAccountBalance(client,accountId2);
console.log("***********************************")
}
async function displayAccountBalance(_client,accountId) {
    // Get the account balance
    const query = await new AccountBalanceQuery()
    .setAccountId(accountId);
    const accountBalance = await query.execute(_client);
    // Print the account balance
    console.log(`Account ${accountId.toString()} Balance: ${accountBalance.toString()} HBAR`);
  }
const displayNFTINFO =async(_client,_tokenID) => {
    const tokenInfoQuery = new TokenInfoQuery()
  .setTokenId(_tokenID);

// Execute the token info query
const tokenInfo = await tokenInfoQuery.execute(_client);
// Display the NFT information
console.log("Token Name:", tokenInfo.name);
console.log("Token Symbol:", tokenInfo.symbol);
console.log("Token ID:", tokenInfo.tokenId.toString());
console.log("Token Type:", tokenInfo.tokenType);
console.log("Token Supply:", tokenInfo.totalSupply.toString());
console.log("Token Decimals:", tokenInfo.decimals);
console.log("Token Memo:", tokenInfo.tokenMemo);
console.log("Admin Key:", tokenInfo.adminKey.toString());
console.log("Supply Key:", tokenInfo.supplyKey.toString());
console.log("Fee Schedule Key:", tokenInfo.feeScheduleKey.toString());
console.log("Custom Fees:", tokenInfo.customFees);

}


const MintNFT = async(_client,_tokenId,supplyKey) => {
    const maxTransactionFee = new Hbar(20);

    //IPFS content identifiers for which we will create a NFT
    const CID = [
      Buffer.from(
        "ipfs://bafyreiao6ajgsfji6qsgbqwdtjdu5gmul7tv2v3pd6kjgcw5o65b2ogst4/metadata.json"
      ),
      Buffer.from(
        "ipfs://bafyreic463uarchq4mlufp7pvfkfut7zeqsqmn3b2x3jjxwcjqx6b5pk7q/metadata.json"
      ),
      Buffer.from(
        "ipfs://bafyreihhja55q6h2rijscl3gra7a3ntiroyglz45z5wlyxdzs6kjh2dinu/metadata.json"
      ),
      Buffer.from(
        "ipfs://bafyreidb23oehkttjbff3gdi4vz7mjijcxjyxadwg32pngod4huozcwphu/metadata.json"
      ),
      Buffer.from(
        "ipfs://bafyreie7ftl6erd5etz5gscfwfiwjmht3b52cevdrf7hjwxx5ddns7zneu/metadata.json"
      )
    ];

    const mintTx = new TokenMintTransaction()
	.setTokenId(_tokenId)
	.setMetadata(CID) //Batch minting - UP TO 10 NFTs in single tx
	.setMaxTransactionFee(maxTransactionFee)
	.freezeWith(_client);

//Sign the transaction with the supply key
const mintTxSign = await mintTx.sign(supplyKey);

//Submit the transaction to a Hedera network
const mintTxSubmit = await mintTxSign.execute(_client);

//Get the transaction receipt
const mintRx = await mintTxSubmit.getReceipt(_client);

//Log the serial number
console.log(`- Created NFT ${_tokenId} with serial: ${mintRx.serials[0].low} \n`);
}
const TokeAssociation = async (_client,_tokenID,accountBID,accountBPrivKey) =>{
    //Create the associate transaction and sign with Alice's key 
const associateAliceTx = await new TokenAssociateTransaction()
.setAccountId(accountBID)
.setTokenIds([_tokenID])
.freezeWith(_client)
.sign(accountBPrivKey);

//Submit the transaction to a Hedera network
const associateAliceTxSubmit = await associateAliceTx.execute(_client);

//Get the transaction receipt
const associateRx = await associateAliceTxSubmit.getReceipt(_client);

//Confirm the transaction was successful
console.log(`- NFT association with Account B's account: ${associateRx.status}\n`);
}
const TransferNFT = async(_client,_tokenId,senderID,recipientID,SenderKey,id) => {
    const tokenTransferTx = await new TransferTransaction()
	.addNftTransfer(_tokenId, id, senderID, recipientID)
	.freezeWith(_client)
	.sign(SenderKey);

const tokenTransferSubmit = await tokenTransferTx.execute(_client);
const tokenTransferRx = await tokenTransferSubmit.getReceipt(_client);

console.log(`\n- NFT transfer from Treasury to account B: ${tokenTransferRx.status} \n`);
}

const updateRoyalityFeesToken = async(_client,_tokenId,_accountId1,_privateKey1) => {
    const royaltyFee = new CustomRoyaltyFee()
    .setNumerator(10) 
    .setDenominator(100)
    .setFeeCollectorAccountId(_accountId1);



    const customFeeSchedule = [royaltyFee];
    const tokenUpdateTransaction = new TokenFeeScheduleUpdateTransaction()
    .setTokenId(_tokenId)
    .setCustomFees(customFeeSchedule)
    .freezeWith(_client);
  
  
  // Sign and execute the token update transaction
    const operatorSignatureUpNFT = await tokenUpdateTransaction.sign(_privateKey1);
    const transactionUPDATENFT = await operatorSignatureUpNFT.execute(_client);
    const receiptNFTUPDATE = await transactionUPDATENFT.getReceipt(_client);
    console.log(`\n- NFT ${receiptNFTUPDATE.status} changed royality fees to 10%: ${receiptNFTUPDATE.status} \n`);

} 


const createEX3 = async() => {
    const myAccountId = process.env.MY_ACCOUNT_ID;
    const myPrivateKey = process.env.MY_PRIVATE_KEY;

    if (!myAccountId || !myPrivateKey) {
        throw new Error("Environment variables MY_ACCOUNT_ID and MY_PRIVATE_KEY must be present");
    }

    const client = Client.forTestnet()
    client.setOperator(myAccountId, myPrivateKey);

   console.log("******* Deploy contract **********")
   const contractID = await deploy(client);
console.log("***********************************")

console.log("******* get Address **********")
await call_get_Address(client,contractID.toString());
console.log("***********************************")

console.log("******* set Address **********")
await call_set_Address(client,contractID.toString(),"0x705279E4536c1aA0ea6Cd98E32D9B2b29FDE8320");
console.log("***********************************")

console.log("******* get updated Address **********")
await call_get_Address(client,contractID.toString());
console.log("***********************************")

}
const deploy = async(_client) =>{
    const address = "0xfbffefd7A24476d5D2B68404816B48C9c41C905e"
    const contractCreate = new ContractCreateFlow()
    .setGas(100000)
    .setConstructorParameters(new ContractFunctionParameters()
    .addAddress(address))
    .setBytecode(bytecode);

//Sign the transaction with the client operator key and submit to a Hedera network
const txResponse = contractCreate.execute(_client);

//Get the receipt of the transaction
const receipt = (await txResponse).getReceipt(_client);

//Get the new contract ID
const newContractId = (await receipt).contractId;
        
console.log("The new contract ID is " +newContractId);
return newContractId;
}
const call_set_Address = async(_client,_newContractId,_newAddress) => {
    const contractExecTx = await new ContractExecuteTransaction()
        //Set the ID of the contract
        .setContractId(_newContractId)
        //Set the gas for the contract call
        .setGas(100000)
        //Set the contract function to call
        .setFunction("set_address", new ContractFunctionParameters().addAddress(_newAddress));

//Submit the transaction to a Hedera network and store the response
const submitExecTx = await contractExecTx.execute(_client);

//Get the receipt of the transaction
const receipt2 = await submitExecTx.getReceipt(_client);

//Confirm the transaction was executed successfully 
console.log("The transaction status is " +receipt2.status.toString());
}   
const call_get_Address = async(_client,newContractId) => {
    const getAddress = new ContractCallQuery()
    .setContractId(newContractId)
    .setGas(210000)
    .setFunction("get_address");

//Sign the token transfer transaction with the treasury account to authorize the transfer and submit

//Submit transfer transaction
const contractCallResult = await getAddress.execute(_client);

// Get the function value
const address = contractCallResult.getAddress();
console.log("Address:", address);
}


const main = async() =>{
await Exer1();
await createEx2();
await createEX3();
}

main().then(() =>{});