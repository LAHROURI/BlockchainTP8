// === CONFIGURATION ===
const CONTRACT_ADDRESS = "0x1261D4dEb718a94d5C0DA1114A50Fa8557Ab9069";
const GANACHE_URL = "http://127.0.0.1:7545";

// IMPORTANT : Chargez l'ABI depuis le fichier local
async function loadABI() {
    try {
        const response = await fetch('HelloWorld.json');
        const artifact = await response.json();
        return artifact.abi; // Extrait seulement la partie ABI
    } catch (error) {
        console.error("Erreur chargement ABI:", error);
        // Fallback ABI simple (en cas de problème)
        return [
            {
                "inputs": [],
                "name": "yourName",
                "outputs": [{"internalType": "string", "name": "", "type": "string"}],
                "stateMutability": "view",
                "type": "function"
            },
            {
                "inputs": [{"internalType": "string", "name": "nm", "type": "string"}],
                "name": "setName",
                "outputs": [],
                "stateMutability": "nonpayable",
                "type": "function"
            }
        ];
    }
}

// === INITIALISATION ===
async function initApp() {
    try {
        // 1. Configuration Web3
        let web3;
        if (typeof window.ethereum !== 'undefined') {
            web3 = new Web3(window.ethereum);
            await window.ethereum.request({ method: 'eth_requestAccounts' });
        } else {
            web3 = new Web3(new Web3.providers.HttpProvider(GANACHE_URL));
        }

        // 2. Récupération du compte
        const accounts = await web3.eth.getAccounts();
        const userAccount = accounts[0];
        
        // 3. Chargement de l'ABI et création du contrat
        const contractABI = await loadABI();
        const contract = new web3.eth.Contract(contractABI, CONTRACT_ADDRESS);
        
        // 4. Mise à jour de l'interface
        document.getElementById('status').textContent = "✅ Connecté à Ganache";
        document.getElementById('account').textContent = userAccount.substring(0, 10) + '...';
        document.getElementById('contractAddr').textContent = CONTRACT_ADDRESS;
        
        // 5. Chargement du nom actuel
        await updateDisplayedName(contract);
        
        // 6. Configuration des événements
        document.getElementById('updateBtn').addEventListener('click', () => {
            updateName(contract, userAccount);
        });
        
        document.getElementById('newName').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') updateName(contract, userAccount);
        });
        
    } catch (error) {
        document.getElementById('status').textContent = "❌ Erreur: " + error.message;
        console.error(error);
    }
}

// === FONCTIONS ===
async function updateDisplayedName(contract) {
    try {
        const name = await contract.methods.yourName().call();
        document.getElementById('currentName').textContent = name;
    } catch (error) {
        document.getElementById('currentName').textContent = "Erreur";
    }
}

async function updateName(contract, userAccount) {
    const newName = document.getElementById('newName').value.trim();
    if (!newName) return alert("Entrez un nom");
    
    const txStatus = document.getElementById('txStatus');
    txStatus.textContent = "⏳ Envoi en cours...";
    
    try {
        const receipt = await contract.methods.setName(newName)
            .send({ from: userAccount, gas: 300000 });
        
        txStatus.textContent = `✅ Réussi! Hash: ${receipt.transactionHash.substring(0, 15)}...`;
        await updateDisplayedName(contract);
        document.getElementById('newName').value = "";
        
    } catch (error) {
        txStatus.textContent = "❌ Erreur: " + error.message;
    }
}

// Démarrage
window.addEventListener('load', initApp);