import {
    Client,
    TopicCreateTransaction,
    TopicUpdateTransaction,
    TopicMessageSubmitTransaction,
    TopicInfoQuery,
    PrivateKey
} from "@hashgraph/sdk";

async function main() {
    try {
        // Step 1: Import necessary modules and libraries (already done above)
        
        // Step 2: Set up the client and provide your Hedera account information
        const accountId = "0.0.6351632"; // Replace with your account ID
        const privateKey = "302e020100300506032b65700422042058f502b0485ed476ccd44366056b6d9c19a0529eb9d719a2b3f2f5d1e2b15bb5"; // Replace with your DER private key starting with ED25...
        
        // Create client for Testnet
        const client = Client.forTestnet();
        client.setOperator(accountId, privateKey);
        
        // Step 3: Create admin and submit keys
        const adminKey = PrivateKey.generate();
        const submitKey = PrivateKey.generate();
        
        console.log("Admin Key:", adminKey.toString());
        console.log("Submit Key:", submitKey.toString());
        
        // Step 4: Create a new topic with a memo: "Hello IDF"
        const topicCreateTx = new TopicCreateTransaction()
            .setTopicMemo("Hello IDF")
            .setAdminKey(adminKey)
            .setSubmitKey(submitKey);
        
        // Step 5: Sign with two keys and execute the topic creation transaction
        const signedTopicCreateTx = await topicCreateTx
            .freezeWith(client)
            .sign(adminKey);
        
        const topicCreateTxResponse = await signedTopicCreateTx.execute(client);
        
        // Step 6: Get the topic ID from the transaction receipt
        const topicCreateReceipt = await topicCreateTxResponse.getReceipt(client);
        const topicId = topicCreateReceipt.topicId;
        
        console.log("Created topic ID:", topicId.toString());
        
        // Step 7: Query the topic info
        const topicInfoQuery = new TopicInfoQuery()
            .setTopicId(topicId);
        
        const topicInfo = await topicInfoQuery.execute(client);
        console.log("Initial Topic Info:");
        console.log("- Topic ID:", topicInfo.topicId.toString());
        console.log("- Memo:", topicInfo.topicMemo);
        console.log("- Admin Key:", topicInfo.adminKey ? topicInfo.adminKey.toString() : "None");
        console.log("- Submit Key:", topicInfo.submitKey ? topicInfo.submitKey.toString() : "None");
        
        // Step 8: Update the topic memo: "Hello ICCN"
        const topicUpdateTx = new TopicUpdateTransaction()
            .setTopicId(topicId)
            .setTopicMemo("Hello ICCN");
        
        // Step 9: Sign with two keys and execute the topic update transaction
        const signedTopicUpdateTx = await topicUpdateTx
            .freezeWith(client)
            .sign(adminKey);
        
        const topicUpdateTxResponse = await signedTopicUpdateTx.execute(client);
        const topicUpdateReceipt = await topicUpdateTxResponse.getReceipt(client);
        console.log("Topic update status:", topicUpdateReceipt.status.toString());
        
        // Step 10: Query the updated topic info
        const updatedTopicInfoQuery = new TopicInfoQuery()
            .setTopicId(topicId);
        
        const updatedTopicInfo = await updatedTopicInfoQuery.execute(client);
        console.log("Updated Topic Info:");
        console.log("- Topic ID:", updatedTopicInfo.topicId.toString());
        console.log("- Memo:", updatedTopicInfo.topicMemo);
        console.log("- Admin Key:", updatedTopicInfo.adminKey ? updatedTopicInfo.adminKey.toString() : "None");
        console.log("- Submit Key:", updatedTopicInfo.submitKey ? updatedTopicInfo.submitKey.toString() : "None");
        
        // Step 11: Submit a message to the topic: "Hello Hedera"
        const messageSubmitTx = new TopicMessageSubmitTransaction()
            .setTopicId(topicId)
            .setMessage("Hello Hedera");
        
        // Sign with submit key
        const signedMessageSubmitTx = await messageSubmitTx
            .freezeWith(client)
            .sign(submitKey);
        
        const messageSubmitTxResponse = await signedMessageSubmitTx.execute(client);
        const messageSubmitReceipt = await messageSubmitTxResponse.getReceipt(client);
        console.log("Message submit status:", messageSubmitReceipt.status.toString());
        
        // Step 12: Retrieve your message from Hedera mirror node
        const mirrorNodeUrl = `https://testnet.mirrornode.hedera.com/api/v1/topics/${topicId}/messages`;
        
        console.log("\nMirror Node URL to check messages:", mirrorNodeUrl);
        console.log("You can manually check the messages at the above URL");
        
        // Optional: Automatically fetch messages from mirror node
        await fetchMessagesFromMirrorNode(topicId);
        
    } catch (error) {
        console.error("Error:", error);
    }
}

// Helper function to fetch messages from mirror node
async function fetchMessagesFromMirrorNode(topicId) {
    try {
        const mirrorNodeUrl = `https://testnet.mirrornode.hedera.com/api/v1/topics/${topicId}/messages`;
        
        const response = await fetch(mirrorNodeUrl);
        const data = await response.json();
        
        console.log("\nMessages from Mirror Node:");
        if (data.messages && data.messages.length > 0) {
            data.messages.forEach((message, index) => {
                console.log(`Message ${index + 1}:`);
                console.log(`- Consensus Timestamp: ${message.consensus_timestamp}`);
                console.log(`- Message: ${Buffer.from(message.message, 'base64').toString()}`);
                console.log(`- Running Hash: ${message.running_hash}`);
                console.log("---");
            });
        } else {
            console.log("No messages found. It might take a few seconds for messages to appear on the mirror node.");
        }
    } catch (error) {
        console.error("Error fetching from mirror node:", error.message);
    }
}

// Run the main function
main();