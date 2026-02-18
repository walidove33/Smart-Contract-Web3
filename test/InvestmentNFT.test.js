const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("InvestmentNFT", function () {
    let InvestmentNFT;
    let nftContract;
    let owner;
    let investor1;
    let investor2;
    const minimumInvestment = ethers.parseEther("0.01");

    beforeEach(async function () {
        [owner, investor1, investor2] = await ethers.getSigners();

        InvestmentNFT = await ethers.getContractFactory("InvestmentNFT");
        nftContract = await InvestmentNFT.deploy(minimumInvestment);
        await nftContract.waitForDeployment();
    });

    describe("Déploiement", function () {
        it("Devrait définir le bon propriétaire", async function () {
            expect(await nftContract.owner()).to.equal(owner.address);
        });

        it("Devrait définir le bon montant minimum", async function () {
            expect(await nftContract.minimumInvestment()).to.equal(minimumInvestment);
        });

        it("Devrait avoir le bon nom et symbole", async function () {
            expect(await nftContract.name()).to.equal("DARVEST Investment NFT");
            expect(await nftContract.symbol()).to.equal("DINV");
        });

        it("Devrait commencer avec 0 NFT", async function () {
            expect(await nftContract.getTotalNFTs()).to.equal(0);
        });
    });

    describe("Mint de NFT", function () {
        it("Devrait permettre de mint un NFT avec le montant minimum", async function () {
            const tx = await nftContract.connect(investor1)
                .mintInvestmentNFT("Action Série A", { value: minimumInvestment });

            await expect(tx)
                .to.emit(nftContract, "InvestmentNFTMinted")
                .withArgs(1, investor1.address, minimumInvestment, "Action Série A");

            expect(await nftContract.balanceOf(investor1.address)).to.equal(1);
            expect(await nftContract.ownerOf(1)).to.equal(investor1.address);
        });

        it("Devrait rejeter un mint avec un montant insuffisant", async function () {
            const tooLow = ethers.parseEther("0.005");

            await expect(
                nftContract.connect(investor1).mintInvestmentNFT("Test", { value: tooLow })
            ).to.be.revertedWith("Montant insuffisant pour mint un NFT");
        });

        it("Devrait permettre de mint plusieurs NFTs", async function () {
            await nftContract.connect(investor1)
                .mintInvestmentNFT("Action A", { value: ethers.parseEther("0.1") });
            await nftContract.connect(investor1)
                .mintInvestmentNFT("Action B", { value: ethers.parseEther("0.2") });

            expect(await nftContract.balanceOf(investor1.address)).to.equal(2);
            expect(await nftContract.getTotalNFTs()).to.equal(2);
        });

        it("Devrait incrémenter correctement les IDs", async function () {
            await nftContract.connect(investor1)
                .mintInvestmentNFT("Test", { value: minimumInvestment });
            await nftContract.connect(investor2)
                .mintInvestmentNFT("Test", { value: minimumInvestment });

            expect(await nftContract.ownerOf(1)).to.equal(investor1.address);
            expect(await nftContract.ownerOf(2)).to.equal(investor2.address);
        });
    });

    describe("Détails des investissements", function () {
        beforeEach(async function () {
            await nftContract.connect(investor1)
                .mintInvestmentNFT("Action Série A", { value: ethers.parseEther("0.5") });
        });

        it("Devrait retourner les bons détails", async function () {
            const details = await nftContract.getInvestmentDetails(1);

            expect(details[0]).to.equal(ethers.parseEther("0.5")); // amount
            expect(details[2]).to.equal("Action Série A"); // investmentType
            expect(details[3]).to.equal(true); // isActive
            expect(details[4]).to.equal(investor1.address); // currentOwner
        });

        it("Devrait rejeter la consultation d'un token inexistant", async function () {
            await expect(
                nftContract.getInvestmentDetails(999)
            ).to.be.revertedWith("Token inexistant");
        });
    });

    describe("Consultation des NFTs", function () {
        beforeEach(async function () {
            await nftContract.connect(investor1)
                .mintInvestmentNFT("A", { value: ethers.parseEther("0.1") });
            await nftContract.connect(investor1)
                .mintInvestmentNFT("B", { value: ethers.parseEther("0.2") });
            await nftContract.connect(investor2)
                .mintInvestmentNFT("C", { value: ethers.parseEther("0.3") });
        });

        it("Devrait retourner tous les NFTs d'un investisseur", async function () {
            const nfts = await nftContract.getInvestorNFTs(investor1.address);

            expect(nfts.length).to.equal(2);
            expect(nfts[0]).to.equal(1);
            expect(nfts[1]).to.equal(2);
        });

        it("Devrait calculer la valeur totale investie", async function () {
            const total = await nftContract.getTotalInvestedByAddress(investor1.address);

            expect(total).to.equal(ethers.parseEther("0.3")); // 0.1 + 0.2
        });
    });

    describe("Transferts de NFT", function () {
        beforeEach(async function () {
            await nftContract.connect(investor1)
                .mintInvestmentNFT("Test", { value: minimumInvestment });
        });

        it("Devrait permettre de transférer un NFT", async function () {
            await nftContract.connect(investor1)
                .transferFrom(investor1.address, investor2.address, 1);

            expect(await nftContract.ownerOf(1)).to.equal(investor2.address);
            expect(await nftContract.balanceOf(investor1.address)).to.equal(0);
            expect(await nftContract.balanceOf(investor2.address)).to.equal(1);
        });

        it("Devrait rejeter le transfert par un non-propriétaire", async function () {
            await expect(
                nftContract.connect(investor2)
                    .transferFrom(investor1.address, investor2.address, 1)
            ).to.be.reverted;
        });
    });

    describe("Fonctions Admin", function () {
        it("Devrait permettre de changer le montant minimum", async function () {
            const newMin = ethers.parseEther("0.05");

            await nftContract.connect(owner).setMinimumInvestment(newMin);

            expect(await nftContract.minimumInvestment()).to.equal(newMin);
        });

        it("Devrait rejeter le changement de minimum par un non-owner", async function () {
            await expect(
                nftContract.connect(investor1).setMinimumInvestment(ethers.parseEther("0.05"))
            ).to.be.reverted;
        });

        it("Devrait permettre de désactiver un investissement", async function () {
            await nftContract.connect(investor1)
                .mintInvestmentNFT("Test", { value: minimumInvestment });

            await nftContract.connect(owner).deactivateInvestment(1);

            const details = await nftContract.getInvestmentDetails(1);
            expect(details[3]).to.equal(false); // isActive = false
        });

        it("Devrait permettre au owner de retirer les fonds", async function () {
            await nftContract.connect(investor1)
                .mintInvestmentNFT("Test", { value: ethers.parseEther("1.0") });

            const initialBalance = await ethers.provider.getBalance(owner.address);

            const tx = await nftContract.connect(owner).withdrawFunds();
            const receipt = await tx.wait();
            const gasUsed = receipt.gasUsed * receipt.gasPrice;

            const finalBalance = await ethers.provider.getBalance(owner.address);

            expect(finalBalance).to.be.closeTo(
                initialBalance + ethers.parseEther("1.0") - gasUsed,
                ethers.parseEther("0.001")
            );
        });
    });

    describe("Statistiques globales", function () {
        it("Devrait retourner les bonnes statistiques", async function () {
            await nftContract.connect(investor1)
                .mintInvestmentNFT("A", { value: ethers.parseEther("0.5") });
            await nftContract.connect(investor2)
                .mintInvestmentNFT("B", { value: ethers.parseEther("1.0") });

            const stats = await nftContract.getGlobalStats();

            expect(stats[0]).to.equal(2); // totalNFTs
            expect(stats[1]).to.equal(ethers.parseEther("1.5")); // totalValue
            expect(stats[2]).to.equal(minimumInvestment); // minInvestment
        });
    });

    describe("Fonction receive", function () {
        it("Devrait mint automatiquement un NFT Standard", async function () {
            await investor1.sendTransaction({
                to: await nftContract.getAddress(),
                value: minimumInvestment
            });

            expect(await nftContract.balanceOf(investor1.address)).to.equal(1);

            const details = await nftContract.getInvestmentDetails(1);
            expect(details[2]).to.equal("Standard");
        });
    });
});
