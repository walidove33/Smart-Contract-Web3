const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("InvestmentTracker", function () {
    let InvestmentTracker;
    let tracker;
    let owner;
    let investor1;
    let investor2;

    beforeEach(async function () {
        // Récupérer les comptes de test
        [owner, investor1, investor2] = await ethers.getSigners();

        // Déployer le contrat
        InvestmentTracker = await ethers.getContractFactory("InvestmentTracker");
        tracker = await InvestmentTracker.deploy();
        await tracker.waitForDeployment();
    });

    describe("Déploiement", function () {
        it("Devrait définir le bon propriétaire", async function () {
            expect(await tracker.owner()).to.equal(owner.address);
        });

        it("Devrait initialiser avec 0 investissement", async function () {
            expect(await tracker.totalInvestments()).to.equal(0);
            expect(await tracker.investorCount()).to.equal(0);
        });
    });

    describe("Investissements", function () {
        it("Devrait permettre d'investir", async function () {
            const investAmount = ethers.parseEther("1.0");

            await tracker.connect(investor1).invest({ value: investAmount });

            expect(await tracker.getInvestment(investor1.address)).to.equal(investAmount);
            expect(await tracker.totalInvestments()).to.equal(investAmount);
            expect(await tracker.investorCount()).to.equal(1);
        });

        it("Devrait rejeter un investissement de 0", async function () {
            await expect(
                tracker.connect(investor1).invest({ value: 0 })
            ).to.be.revertedWith("Le montant doit etre superieur a zero");
        });

        it("Devrait permettre plusieurs investissements du même investisseur", async function () {
            const amount1 = ethers.parseEther("1.0");
            const amount2 = ethers.parseEther("0.5");

            await tracker.connect(investor1).invest({ value: amount1 });
            await tracker.connect(investor1).invest({ value: amount2 });

            expect(await tracker.getInvestment(investor1.address)).to.equal(amount1 + amount2);
            expect(await tracker.investorCount()).to.equal(1); // Toujours 1 investisseur unique
        });

        it("Devrait émettre l'événement InvestmentMade", async function () {
            const investAmount = ethers.parseEther("1.0");

            await expect(tracker.connect(investor1).invest({ value: investAmount }))
                .to.emit(tracker, "InvestmentMade")
                .withArgs(investor1.address, investAmount, await ethers.provider.getBlock('latest').then(b => b.timestamp + 1));
        });
    });

    describe("Retraits", function () {
        beforeEach(async function () {
            // Investir 1 ETH pour les tests de retrait
            await tracker.connect(investor1).invest({ value: ethers.parseEther("1.0") });
        });

        it("Devrait permettre de retirer son investissement", async function () {
            const initialBalance = await ethers.provider.getBalance(investor1.address);

            const tx = await tracker.connect(investor1).withdraw();
            const receipt = await tx.wait();
            const gasUsed = receipt.gasUsed * receipt.gasPrice;

            const finalBalance = await ethers.provider.getBalance(investor1.address);

            // Le solde devrait augmenter de ~1 ETH (moins les frais de gas)
            expect(finalBalance).to.be.closeTo(
                initialBalance + ethers.parseEther("1.0") - gasUsed,
                ethers.parseEther("0.001") // Marge d'erreur pour le gas
            );

            expect(await tracker.getInvestment(investor1.address)).to.equal(0);
        });

        it("Devrait rejeter le retrait si aucun investissement", async function () {
            await expect(
                tracker.connect(investor2).withdraw()
            ).to.be.revertedWith("Aucun investissement a retirer");
        });

        it("Devrait permettre un retrait partiel", async function () {
            const partialAmount = ethers.parseEther("0.5");

            await tracker.connect(investor1).withdrawPartial(partialAmount);

            expect(await tracker.getInvestment(investor1.address)).to.equal(
                ethers.parseEther("0.5")
            );
        });
    });

    describe("Fonctions Admin", function () {
        it("Devrait permettre au propriétaire de transférer la propriété", async function () {
            await tracker.connect(owner).transferOwnership(investor1.address);

            expect(await tracker.owner()).to.equal(investor1.address);
        });

        it("Devrait rejeter le transfert de propriété par un non-propriétaire", async function () {
            await expect(
                tracker.connect(investor1).transferOwnership(investor2.address)
            ).to.be.revertedWith("Seul le proprietaire peut executer cette fonction");
        });

        it("Devrait permettre le retrait d'urgence au propriétaire", async function () {
            await tracker.connect(investor1).invest({ value: ethers.parseEther("1.0") });

            const initialBalance = await ethers.provider.getBalance(owner.address);

            const tx = await tracker.connect(owner).emergencyWithdraw();
            const receipt = await tx.wait();
            const gasUsed = receipt.gasUsed * receipt.gasPrice;

            const finalBalance = await ethers.provider.getBalance(owner.address);

            expect(finalBalance).to.be.closeTo(
                initialBalance + ethers.parseEther("1.0") - gasUsed,
                ethers.parseEther("0.001")
            );
        });
    });

    describe("Statistiques", function () {
        it("Devrait retourner les bonnes statistiques", async function () {
            await tracker.connect(investor1).invest({ value: ethers.parseEther("1.0") });
            await tracker.connect(investor2).invest({ value: ethers.parseEther("2.0") });

            const stats = await tracker.getStats();

            expect(stats[0]).to.equal(ethers.parseEther("3.0")); // totalInvestments
            expect(stats[1]).to.equal(2); // investorCount
            expect(stats[2]).to.equal(ethers.parseEther("3.0")); // contractBalance
        });
    });
});
