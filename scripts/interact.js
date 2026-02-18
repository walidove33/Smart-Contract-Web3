const hre = require("hardhat");

/**
 * Script d'interaction avec les smart contracts déployés
 * 
 * Ce script montre comment:
 * - Se connecter à un contrat déployé
 * - Appeler des fonctions en lecture (view)
 * - Appeler des fonctions en écriture (transactions)
 * - Écouter les événements
 */

// ⚠️ IMPORTANT: Remplacer par les vraies adresses après déploiement
const INVESTMENT_TRACKER_ADDRESS = "VOTRE_ADRESSE_ATELIER_1";
const INVESTMENT_NFT_ADDRESS = "VOTRE_ADRESSE_ATELIER_2";

async function main() {
    console.log("===========================================");
    console.log("INTERACTION AVEC LES SMART CONTRACTS");
    console.log("===========================================\n");

    // Récupérer les comptes
    const [owner, investor1, investor2] = await hre.ethers.getSigners();

    console.log("👥 Comptes disponibles:");
    console.log("   - Owner:", owner.address);
    console.log("   - Investor 1:", investor1.address);
    console.log("   - Investor 2:", investor2.address);
    console.log();

    // ============================================
    // ATELIER 1: InvestmentTracker
    // ============================================

    console.log("\n📋 ATELIER 1 - InvestmentTracker");
    console.log("===========================================");

    try {
        // Se connecter au contrat
        const InvestmentTracker = await hre.ethers.getContractFactory("InvestmentTracker");
        const tracker = InvestmentTracker.attach(INVESTMENT_TRACKER_ADDRESS);

        console.log("✅ Connecté au contrat:", INVESTMENT_TRACKER_ADDRESS);

        // 1. Consulter les statistiques
        console.log("\n📊 Statistiques initiales:");
        const stats = await tracker.getStats();
        console.log("   - Total investments:", hre.ethers.formatEther(stats[0]), "MATIC");
        console.log("   - Investor count:", stats[1].toString());
        console.log("   - Contract balance:", hre.ethers.formatEther(stats[2]), "MATIC");

        // 2. Investir 0.1 MATIC
        console.log("\n💰 Investissement de 0.1 MATIC...");
        const investAmount = hre.ethers.parseEther("0.1");
        const tx1 = await tracker.connect(investor1).invest({ value: investAmount });
        await tx1.wait();
        console.log("✅ Transaction confirmée:", tx1.hash);

        // 3. Consulter l'investissement
        console.log("\n🔍 Consultation de l'investissement:");
        const myInvestment = await tracker.connect(investor1).getMyInvestment();
        console.log("   - Montant investi:", hre.ethers.formatEther(myInvestment), "MATIC");

        // 4. Statistiques mises à jour
        console.log("\n📊 Statistiques après investissement:");
        const newStats = await tracker.getStats();
        console.log("   - Total investments:", hre.ethers.formatEther(newStats[0]), "MATIC");
        console.log("   - Investor count:", newStats[1].toString());
        console.log("   - Contract balance:", hre.ethers.formatEther(newStats[2]), "MATIC");

        // 5. Écouter les événements
        console.log("\n📻 Récupération des événements InvestmentMade:");
        const filter = tracker.filters.InvestmentMade();
        const events = await tracker.queryFilter(filter);

        events.forEach((event, index) => {
            console.log(`   Événement ${index + 1}:`);
            console.log(`   - Investor: ${event.args.investor}`);
            console.log(`   - Amount: ${hre.ethers.formatEther(event.args.amount)} MATIC`);
            console.log(`   - Timestamp: ${new Date(Number(event.args.timestamp) * 1000).toLocaleString()}`);
        });

    } catch (error) {
        console.log("⚠️  Erreur:", error.message);
        if (INVESTMENT_TRACKER_ADDRESS === "VOTRE_ADRESSE_ATELIER_1") {
            console.log("💡 N'oubliez pas de remplacer VOTRE_ADRESSE_ATELIER_1 par l'adresse réelle!");
        }
    }

    // ============================================
    // ATELIER 2: InvestmentNFT
    // ============================================

    console.log("\n\n📋 ATELIER 2 - InvestmentNFT");
    console.log("===========================================");

    try {
        // Se connecter au contrat NFT
        const InvestmentNFT = await hre.ethers.getContractFactory("InvestmentNFT");
        const nftContract = InvestmentNFT.attach(INVESTMENT_NFT_ADDRESS);

        console.log("✅ Connecté au contrat:", INVESTMENT_NFT_ADDRESS);

        // 1. Consulter les infos du contrat
        console.log("\n📊 Informations du contrat NFT:");
        const name = await nftContract.name();
        const symbol = await nftContract.symbol();
        const minInvestment = await nftContract.minimumInvestment();

        console.log("   - Nom:", name);
        console.log("   - Symbole:", symbol);
        console.log("   - Minimum Investment:", hre.ethers.formatEther(minInvestment), "MATIC");

        // 2. Mint un NFT
        console.log("\n🎨 Mint d'un NFT d'investissement...");
        const mintAmount = hre.ethers.parseEther("0.05"); // 0.05 MATIC
        const tx2 = await nftContract.connect(investor1).mintInvestmentNFT(
            "Action Série A",
            { value: mintAmount }
        );
        const receipt = await tx2.wait();
        console.log("✅ NFT minté! Transaction:", tx2.hash);

        // Récupérer le token ID depuis les événements
        const mintEvent = receipt.logs.find(log => {
            try {
                return nftContract.interface.parseLog(log)?.name === "InvestmentNFTMinted";
            } catch {
                return false;
            }
        });

        if (mintEvent) {
            const parsedEvent = nftContract.interface.parseLog(mintEvent);
            const tokenId = parsedEvent.args.tokenId;
            console.log("   - Token ID:", tokenId.toString());

            // 3. Consulter les détails du NFT
            console.log("\n🔍 Détails du NFT minté:");
            const details = await nftContract.getInvestmentDetails(tokenId);
            console.log("   - Amount:", hre.ethers.formatEther(details[0]), "MATIC");
            console.log("   - Timestamp:", new Date(Number(details[1]) * 1000).toLocaleString());
            console.log("   - Type:", details[2]);
            console.log("   - Active:", details[3]);
            console.log("   - Owner:", details[4]);
        }

        // 4. Consulter tous les NFTs d'un investisseur
        console.log("\n👤 NFTs possédés par investor1:");
        const ownedNFTs = await nftContract.getInvestorNFTs(investor1.address);
        console.log("   - Nombre de NFTs:", ownedNFTs.length);
        console.log("   - Token IDs:", ownedNFTs.map(id => id.toString()).join(", "));

        // 5. Calculer la valeur totale
        console.log("\n💵 Valeur totale investie:");
        const totalInvested = await nftContract.getTotalInvestedByAddress(investor1.address);
        console.log("   - Total:", hre.ethers.formatEther(totalInvested), "MATIC");

        // 6. Statistiques globales
        console.log("\n📊 Statistiques globales:");
        const globalStats = await nftContract.getGlobalStats();
        console.log("   - Total NFTs:", globalStats[0].toString());
        console.log("   - Total Value:", hre.ethers.formatEther(globalStats[1]), "MATIC");
        console.log("   - Min Investment:", hre.ethers.formatEther(globalStats[2]), "MATIC");

    } catch (error) {
        console.log("⚠️  Erreur:", error.message);
        if (INVESTMENT_NFT_ADDRESS === "VOTRE_ADRESSE_ATELIER_2") {
            console.log("💡 N'oubliez pas de remplacer VOTRE_ADRESSE_ATELIER_2 par l'adresse réelle!");
        }
    }

    console.log("\n===========================================");
    console.log("✅ Script d'interaction terminé!");
    console.log("===========================================\n");
}

// Exécuter le script
main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("❌ Erreur:", error);
        process.exit(1);
    });
