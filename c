const transaction=await transactionR.freezeWith(client)
    const sig1 = PrivateKey.fromString(operatorConfig.privateKey).signTransaction(transaction)
    const sig2 = PrivateKey.fromString(operatorConfig.accountId1PrivateKey).signTransaction(transaction)
    const signatureTX = await transaction.addSignature(PrivateKey.fromString(operatorConfig.privateKey).publicKey,sig1)
    .addSignature(PrivateKey.fromString(operatorConfig.accountId1PrivateKey).publicKey,sig2);
