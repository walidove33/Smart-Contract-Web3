require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
    solidity: {
        version: "0.8.20",
        settings: {
            optimizer: {
                enabled: true,
                runs: 200
            }
        }
    },
    networks: {
        // Polygon Amoy Testnet (current official testnet)
        polygon_amoy: {
            url: process.env.POLYGON_RPC_URL || "https://rpc-amoy.polygon.technology/",
            accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
            chainId: 80002,
            gasPrice: 10000000000, // 10 Gwei (réduit pour économiser le gas)
        },
        // Local development network
        localhost: {
            url: "http://127.0.0.1:8545"
        }
    },
    etherscan: {
        // Pour la vérification des contrats sur PolygonScan
        apiKey: {
            polygonAmoy: process.env.POLYGONSCAN_API_KEY || ""
        }
    },
    paths: {
        sources: "./contracts",
        tests: "./test",
        cache: "./cache",
        artifacts: "./artifacts"
    }
};
