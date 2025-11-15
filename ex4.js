const {
    ContractCreateTransaction,
    Client,
    ContractFunctionParameters,
    FileCreateTransaction,
    ContractExecuteTransaction,
    PrivateKey,
  } = require('@hashgraph/sdk');
  const operatorConfig = require('./operator.json');
  const contractInf = require("./HelloHedera.json");
   let client = Client.forTestnet();
    client.setOperator(operatorConfig.accountId,PrivateKey.fromString(operatorConfig.privateKey))
  // Task 1
  async function deployContract() {
    // Contract deployment Implementation goes here..
    // return 'contractId' in string format;
   
    const contractCreate = new ContractCreateTransaction()
    .setGas(100000)
    .setConstructorParameters(new ContractFunctionParameters())
    .setBytecode(contractInf.bytecode);
    const tx = await contractCreate.execute(client);
    const reciept = await tx.getReceipt(client);
    return reciept.contractId.toString();
  }
  
  // Task 2
  async function callContract(number1, number2) {
    // return transactionId of the contract execution transaction;
    const contractID =await deployContract();
    const functionParams= new ContractFunctionParameters()
    .addUint16(4)
    .addUint16(3)
    const transaction = await new ContractExecuteTransaction()
    .setContractId(contractID)
    .setGas(100000)
    .setFunction("function1",functionParams)
    .execute(client)
    return transaction.transactionId.toString();
  }
  
  // module.exports = { deployContract, callContract };
  deployContract();