const hre = require("hardhat");

/**
 * Script de déploiement pour InvestmentNFT (Atelier 2)
 * 
 * Ce script:
 * 1. Compile le contrat NFT
 * 2. Le déploie avec un montant minimum d'investissement
 * 3. Affiche l'adresse du contrat déployé
 */
async function main() {
    console.log("===========================================");
    console.log("DÉPLOIEMENT - ATELIER 2: InvestmentNFT");
    console.log("===========================================\n");

    // Récupérer le compte qui déploie
    const [deployer] = await hre.ethers.getSigners();

    console.log("📝 Déploiement avec le compte:", deployer.address);

    // Récupérer le solde du déployeur
    const balance = await hre.ethers.provider.getBalance(deployer.address);
    console.log("💰 Solde du compte:", hre.ethers.formatEther(balance), "MATIC\n");

    // Vérifier qu'il y a assez de fonds
    if (balance === 0n) {
        console.log("❌ ERREUR: Pas assez de MATIC pour déployer!");
        console.log("📌 Obtenez des tokens de test sur: https://faucet.polygon.technology/");
        return;
    }

    // Définir le montant minimum d'investissement: 0.01 MATIC
    const minimumInvestment = hre.ethers.parseEther("0.01");

    console.log("⚙️  Paramètres de déploiement:");
    console.log("   - Montant minimum:", hre.ethers.formatEther(minimumInvestment), "MATIC");
    console.log();

    console.log("⏳ Compilation et déploiement du contrat...\n");

    // Déployer le contrat
    const InvestmentNFT = await hre.ethers.getContractFactory("InvestmentNFT");
    const investmentNFT = await InvestmentNFT.deploy(minimumInvestment);

    // Attendre le déploiement
    await investmentNFT.waitForDeployment();

    const contractAddress = await investmentNFT.getAddress();

    console.log("✅ InvestmentNFT déployé avec succès!\n");
    console.log("===========================================");
    console.log("📍 ADRESSE DU CONTRAT:", contractAddress);
    console.log("===========================================\n");

    // Informations supplémentaires
    console.log("📊 Informations du contrat:");
    console.log("   - Nom:", await investmentNFT.name());
    console.log("   - Symbole:", await investmentNFT.symbol());
    console.log("   - Owner:", await investmentNFT.owner());
    console.log("   - Minimum Investment:", hre.ethers.formatEther(await investmentNFT.minimumInvestment()), "MATIC");
    console.log("   - Total NFTs:", await investmentNFT.getTotalNFTs());

    // Récupérer le réseau
    const network = await hre.ethers.provider.getNetwork();
    console.log("\n🌐 Réseau:", network.name);
    console.log("🔗 Chain ID:", network.chainId);

    // Link vers le block explorer
    if (network.chainId === 80002n) {
        console.log("\n🔍 Visualiser sur PolygonScan:");
        console.log(`   https://amoy.polygonscan.com/address/${contractAddress}`);
        console.log(`   https://amoy.polygonscan.com/token/${contractAddress}`);
    }

    console.log("\n💡 PROCHAINES ÉTAPES:");
    console.log("   1. Sauvegardez l'adresse du contrat ci-dessus");
    console.log("   2. Importez ce NFT dans MetaMask:");
    console.log(`      - Adresse: ${contractAddress}`);
    console.log(`      - Token ID: (après mint)`);
    console.log("   3. Mintez votre premier NFT avec le script interact.js");
    console.log("   4. Vérifiez le contrat sur PolygonScan avec:");
    console.log(`      npx hardhat verify --network polygon_amoy ${contractAddress} "${minimumInvestment}"`);

    console.log("\n===========================================\n");
}

// Exécuter le script
main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("❌ Erreur lors du déploiement:", error);
        process.exit(1);
    });
