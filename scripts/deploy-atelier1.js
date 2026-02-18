const hre = require("hardhat");

/**
 * Script de déploiement pour InvestmentTracker (Atelier 1)

 */
async function main() {
    console.log("===========================================");
    console.log("DÉPLOIEMENT - ATELIER 1: InvestmentTracker");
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

    console.log("⏳ Compilation et déploiement du contrat...\n");

    // Déployer le contrat
    const InvestmentTracker = await hre.ethers.getContractFactory("InvestmentTracker");
    const investmentTracker = await InvestmentTracker.deploy();

    // Attendre le déploiement
    await investmentTracker.waitForDeployment();

    const contractAddress = await investmentTracker.getAddress();

    console.log("✅ InvestmentTracker déployé avec succès!\n");
    console.log("===========================================");
    console.log("📍 ADRESSE DU CONTRAT:", contractAddress);
    console.log("===========================================\n");

    // Informations supplémentaires
    console.log("📊 Informations du contrat:");
    console.log("   - Owner:", await investmentTracker.owner());
    console.log("   - Total investments:", await investmentTracker.totalInvestments());
    console.log("   - Investor count:", await investmentTracker.investorCount());

    // Récupérer le réseau
    const network = await hre.ethers.provider.getNetwork();
    console.log("\n🌐 Réseau:", network.name);
    console.log("🔗 Chain ID:", network.chainId);

    // Link vers le block explorer
    if (network.chainId === 80002n) {
        console.log("\n🔍 Visualiser sur PolygonScan:");
        console.log(`   https://amoy.polygonscan.com/address/${contractAddress}`);
    }

    console.log("\n💡 PROCHAINES ÉTAPES:");
    console.log("   1. Sauvegardez l'adresse du contrat ci-dessus");
    console.log("   2. Importez cette adresse dans MetaMask pour interagir");
    console.log("   3. Utilisez le script interact.js pour tester le contrat");
    console.log("   4. Vérifiez le contrat sur PolygonScan avec:");
    console.log(`      npx hardhat verify --network polygon_amoy ${contractAddress}`);

    console.log("\n===========================================\n");
}

// Exécuter le script
main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("❌ Erreur lors du déploiement:", error);
        process.exit(1);
    });
