const {
  TransferTransaction,
  Hbar,
  Client,
  AccountCreateTransaction,
  AccountAllowanceApproveTransaction,
  PrivateKey,
  AccountId,
  TransactionId,
  AccountBalanceQuery,
} = require('@hashgraph/sdk');

const operatorConfig = require('./operator.json');

async function account1Details() {
  return account1Info;
}

async function account2Details() {
  return account2Info;
}

async function account3Details() {
  return account3Info;
}

const client = Client.forTestnet();
client.setOperator(operatorConfig.accountId, PrivateKey.fromString(operatorConfig.privateKey));
client.setDefaultMaxTransactionFee(new Hbar(10));

let account1Info = {};
let account2Info = {};
let account3Info = {};
let transactID = {}
async function createAccounts() {
  const createAccount1Promise = createAccount();
  const createAccount2Promise = createAccount();
  const createAccount3Promise = createAccount();
  account1Info = await createAccount1Promise;
  account2Info = await createAccount2Promise;
  account3Info = await createAccount3Promise;
}

async function createAccount() {
  let accountInfo = {};
  // Create KeyPair
  let privateKey = await PrivateKey.generateED25519Async();
  let publicKey = privateKey.publicKey;
  accountInfo['PrivateKey'] = privateKey.toString();
  accountInfo['PublicKey'] = publicKey.toString();

  //Create a new account with 100 Hbar starting balance
  const newAccountTx = await new AccountCreateTransaction()
    .setKey(publicKey)
    .setInitialBalance(Hbar.from(100))
    .execute(client);

  //Request the receipt of the transaction
  const receipt = await newAccountTx.getReceipt(client);

  //Get the account ID
  accountInfo['accountId'] = receipt.accountId.toString();

  console.log('Newly Created Account info', accountInfo);
  return accountInfo;
}

async function createAllowance() {
  
  await createAccounts();
    const accInfo1 = await account1Details();
    const accInfo2 = await account2Details();
    const transaction = new AccountAllowanceApproveTransaction()
    .approveHbarAllowance(accInfo1["accountId"],accInfo2["accountId"],Hbar.from(20))
    .freezeWith(client)
    const signTx =await transaction.sign(PrivateKey.fromString(accInfo1['PrivateKey']))
    const txResp = await signTx.execute(client);
    const resp = await txResp.getReceipt(client);
    //return resp.status.toString();
    return true;
    //Create Allowance implementation goes below
  }
  
  async function spendAllowance() {
    const accInfo1 = await account1Details();
    const accInfo2 = await account2Details();
    const accInfo3 = await account3Details();
    const tx1 = TransactionId.generate(accInfo2["accountId"])
    const transaction = await new TransferTransaction()
    .setTransactionId(tx1)
    .addApprovedHbarTransfer(accInfo1["accountId"],Hbar.from(20).negated())
    .addHbarTransfer(accInfo3["accountId"],Hbar.from(20))
    .freezeWith(client)
    .sign(PrivateKey.fromString(accInfo2["PrivateKey"]));
  
    const tx = await transaction.execute(client);
    const resp = await tx.getReceipt(client);
     console.log(resp);
    //return resp.status.toString()
     return true;
     //Spend Allowance Implementation goes below
  }
  
// createAllowance().then(() => {
//   spendAllowance()
// });

createAccount();