# Ateliers Smart Contracts - Blockchain Polygon

> Développement et déploiement de smart contracts Solidity sur le réseau Polygon Amoy dans le cadre du projet DARVEST

[![Solidity](https://img.shields.io/badge/Solidity-0.8.20-363636?style=flat-square&logo=solidity)](https://docs.soliditylang.org/)
[![Hardhat](https://img.shields.io/badge/Hardhat-2.19.0-yellow?style=flat-square)](https://hardhat.org/)
[![Polygon](https://img.shields.io/badge/Polygon-Amoy_Testnet-8247E5?style=flat-square&logo=polygon)](https://polygon.technology/)

---

## 📚 Atelier 1 : Smart Contract de Gestion d'Investissements

### Présentation du projet

Ce projet consiste en la conception et le déploiement d'un smart contract Solidity sur le réseau Polygon Amoy. L'objectif principal est de mettre en œuvre une gestion décentralisée d'investissements permettant d'associer des montants à des adresses de portefeuilles spécifiques, tout en garantissant la transparence et la traçabilité des transactions.

### Objectif pédagogique

Cet atelier a été réalisé dans le cadre d'un programme d'apprentissage blockchain visant à maîtriser le cycle complet de vie d'un smart contract : conception, écriture, compilation, déploiement et interaction avec la blockchain.

### Architecture et fonctionnement

L'interaction avec le contrat repose sur trois composants principaux :

**Wallet (MetaMask)** : Interface utilisateur permettant de signer les transactions et de fournir l'identité de l'expéditeur via la clé privée. Le wallet garantit l'authentification décentralisée de chaque opération.

**Smart Contract (Solidity)** : Cœur logique du système, il reçoit les appels, exécute les règles métier et vérifie les autorisations via un système de contrôle d'accès basé sur le rôle Owner.

**Blockchain (Polygon)** : Registre distribué qui enregistre l'état final du contrat de manière immuable et transparente après validation par le réseau.

### Fonctionnalités du Smart Contract

- ✅ Enregistrer un investissement associé à une adresse wallet
- ✅ Consulter publiquement les montants investis par adresse
- ✅ Retirer des fonds dans le respect des permissions
- ✅ Restreindre les opérations critiques à l'administrateur (Owner)
- ✅ Émettre des événements pour la traçabilité des actions
- ✅ Garantir l'intégrité des données via la validation blockchain

### Configuration technique

| Composant | Version / Configuration |
|-----------|------------------------|
| **Compilateur Solidity** | 0.8.20 |
| **Framework** | Hardhat 2.19.0 |
| **Bibliothèques** | OpenZeppelin Contracts 5.0.0 |
| **Réseau de test** | Polygon Amoy (Chain ID: 80002) |
| **Gestion des secrets** | dotenv (isolation des clés privées) |
| **Provider** | Ethers.js 6.x |

### Analyse du stockage On-chain vs Off-chain

#### Données stockées on-chain

| Donnée | Justification |
|--------|---------------|
| **Mapping des investissements** | Traçabilité immuable et transparence des montants |
| **Adresses des investisseurs** | Identification décentralisée des participants |
| **Timestamps** | Horodatage certifié des opérations |
| **État de propriété (Owner)** | Contrôle d'accès aux fonctions sensibles |
| **Événements (Events)** | Historique complet et vérifiable des actions |

#### Données exclues du stockage on-chain

| Donnée | Raison de l'exclusion |
|--------|----------------------|
| **Informations personnelles** | Conformité RGPD et protection de la vie privée |
| **Documents justificatifs** | Optimisation des coûts de gas (alternative: hash IPFS) |
| **Images et médias** | Taille prohibitive pour le stockage blockchain |
| **Historique applicatif** | Gestion plus efficace via bases de données off-chain |

### Procédure d'installation

```bash
# Installation des dépendances
npm install

# Configuration du fichier .env
# Créer le fichier .env avec :
PRIVATE_KEY=votre_cle_privee_metamask
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology/

# Compilation du contrat
npx hardhat compile

# Déploiement sur Polygon Amoy
npx hardhat run scripts/deploy-atelier1.js --network polygon_amoy
```

### Références de déploiement

| Information | Valeur |
|-------------|--------|
| **Adresse du contrat** | `0x...` *(à compléter après déploiement)* |
| **Réseau** | Polygon Amoy Testnet |
| **Chain ID** | 80002 |
| **Explorateur** | [PolygonScan Amoy](https://amoy.polygonscan.com/) |

### Schéma d'architecture

```
Utilisateur (MetaMask Wallet)
           ↓
    [Signe transaction]
           ↓
Smart Contract InvestmentTracker
           ↓
    [Exécute logique métier]
           ↓
Blockchain Polygon (Validation)
           ↓
    [Stockage immuable]
           ↓
Données publiques on-chain
```

### Conclusion

Ce projet démontre les principes fondamentaux des applications décentralisées : **transparence**, **sécurité**, **traçabilité** et **absence d'intermédiaire**. Il constitue une base solide pour le développement d'applications blockchain plus avancées intégrant des interfaces frontend et une logique métier complexe.

⚠️ **Note** : Ce projet est une démonstration pédagogique réalisée sur un réseau de test. Aucun actif financier réel n'est manipulé.

---

## 🎨 Atelier 2 : DARVEST NFT - Tokenisation d'Investissements

### Présentation du projet

Projet de tokenisation d'actifs réels sur la blockchain Polygon Amoy. Ce contrat permet d'émettre des **titres de propriété numériques** (NFT) conformes au standard ERC-721, chacun représentant une part d'investissement dans le projet DARVEST. Chaque NFT encapsule une valeur d'investissement et des métadonnées associées, garantissant ainsi une preuve de propriété infalsifiable.

### Objectif pédagogique

Comprendre le lien entre **investissement tokenisé**, **smart contracts** et **NFT**. Cet atelier explore comment les NFTs peuvent représenter des droits réels (parts sociales, actions, propriété fractionnée) de manière décentralisée et transférable.

### Stack technique

| Composant | Technologie |
|-----------|-------------|
| **Smart Contract** | Solidity 0.8.20 (ERC-721 + Enumerable + Ownable) |
| **Blockchain** | Polygon Amoy Testnet |
| **Standards** | OpenZeppelin ERC-721 |
| **Métadonnées** | On-chain + URI externe (compatible IPFS) |
| **Framework** | Hardhat avec Ethers.js |
| **Sécurité** | OpenZeppelin Contracts auditées |

### Architecture du système NFT

```
Investisseur (Wallet)
          ↓
   [Effectue paiement]
          ↓
Smart Contract InvestmentNFT
          ↓
   [Mint NFT unique]
          ↓
NFT Token (ERC-721)
   • ID unique
   • Montant investi
   • Type d'investissement
   • Métadonnées
          ↓
Blockchain Polygon
          ↓
Propriété transférable et vérifiable
```

### Fonctionnalités clés

#### Fonctions publiques

| Fonction | Description | Type |
|----------|-------------|------|
| `mintInvestmentNFT(string type)` | Émet un NFT d'investissement | Payable |
| `getInvestmentDetails(uint256 tokenId)` | Récupère les détails d'un NFT | View |
| `getInvestorNFTs(address investor)` | Liste tous les NFTs d'un investisseur | View |
| `getTotalInvestedByAddress(address)` | Calcule la valeur totale investie | View |
| `transferFrom(address, address, uint256)` | Transfère un NFT (standard ERC-721) | External |

#### Fonctions administratives (Owner)

| Fonction | Description |
|----------|-------------|
| `setMinimumInvestment(uint256)` | Modifier le montant minimum |
| `deactivateInvestment(uint256)` | Désactiver un investissement |
| `withdrawFunds()` | Retirer les fonds du contrat |
| `mintInvestmentNFTTo(address, string)` | Mint pour une adresse spécifique |

### Pertinence des NFTs pour DARVEST

#### Pourquoi utiliser des NFTs ?

**1. Preuve de propriété immuable**  
Chaque NFT constitue un certificat de propriété numérique infalsifiable, enregistré de manière permanente sur la blockchain.

**2. Transférabilité**  
Les parts d'investissement peuvent être transférées entre investisseurs sans intermédiaire, réduisant les coûts et les délais.

**3. Fractionnement d'actifs**  
Permet de diviser un actif immobilier en plusieurs parts tokenisées, rendant l'investissement accessible à un plus grand nombre.

**4. Liquidité accrue**  
Les NFTs peuvent être échangés sur des marketplaces secondaires (OpenSea, Rarible), créant un marché secondaire pour les parts DARVEST.

**5. Automatisation via smart contracts**  
Distribution automatique de dividendes, gestion des droits de vote, et exécution de clauses contractuelles sans tiers de confiance.

**6. Transparence totale**  
Historique complet des transactions et de la propriété consultable publiquement sur la blockchain.

### Installation et déploiement

```bash
# Installation des dépendances
npm install

# Compilation du contrat
npx hardhat compile

# Déploiement avec montant minimum (0.01 MATIC = 10^16 wei)
npx hardhat run scripts/deploy-atelier2.js --network polygon_amoy

# Vérification du contrat sur PolygonScan
npx hardhat verify --network polygon_amoy ADRESSE_CONTRAT "10000000000000000"
```

### Structure du projet

```
Smart Contract Atelier 1 et 2/
├── contracts/
│   ├── InvestmentTracker.sol    # Atelier 1
│   └── InvestmentNFT.sol         # Atelier 2 (ERC-721)
├── scripts/
│   ├── deploy-atelier1.js
│   ├── deploy-atelier2.js
│   └── interact.js
├── test/
│   ├── InvestmentTracker.test.js
│   └── InvestmentNFT.test.js
├── documentation/
│   ├── atelier1-explanation.md
│   └── atelier2-explanation.md
└── README.md
```

### Données de déploiement en direct

| Information | Valeur |
|-------------|--------|
| **Adresse du contrat** | `0x...` *(à compléter après déploiement)* |
| **Nom du NFT** | DARVEST Investment NFT |
| **Symbole** | DINV |
| **Standard** | ERC-721 |
| **Montant minimum** | 0.01 MATIC |
| **Explorateur** | [PolygonScan Amoy](https://amoy.polygonscan.com/) |

### Cas d'usage DARVEST

#### Scénario : Investissement immobilier tokenisé

1. **Acquisition d'un bien** : DARVEST acquiert un immeuble de 1M€
2. **Fractionnement** : Émission de 1000 NFTs à 1000€ chacun
3. **Investissement** : Les investisseurs achètent des NFTs (parts)
4. **Rendement** : Distribution automatique des loyers via smart contract
5. **Liquidité** : Les investisseurs peuvent revendre leurs NFTs sur un marché secondaire
6. **Gouvernance** : Les détenteurs de NFTs votent sur les décisions importantes

### Sécurité et auditabilité

- ✅ Utilisation de contrats OpenZeppelin audités
- ✅ Pattern Checks-Effects-Interactions pour prévenir la réentrance
- ✅ Contrôle d'accès basé sur Ownable
- ✅ Émission d'événements pour chaque action critique
- ✅ Validation des entrées sur toutes les fonctions publiques

### Documentation complémentaire

Pour une compréhension approfondie des mécanismes on-chain/off-chain et des diagrammes détaillés, consultez :

- 📄 [Documentation Atelier 1](documentation/atelier1-explanation.md)
- 📄 [Documentation Atelier 2](documentation/atelier2-explanation.md)

---

## 🔧 Commandes utiles

```bash
# Compilation
npx hardhat compile

# Tests unitaires
npx hardhat test

# Déploiement Atelier 1
npm run deploy:atelier1

# Déploiement Atelier 2
npm run deploy:atelier2

# Interaction avec les contrats
npx hardhat run scripts/interact.js --network polygon_amoy

# Console Hardhat
npx hardhat console --network polygon_amoy
```

---

## 📊 Livrables du projet

### Atelier 1 - InvestmentTracker
- ✅ Code source commenté (277 lignes)
- ✅ Documentation technique complète
- ✅ Analyse on-chain / off-chain
- ✅ Schémas d'architecture
- 🔜 Preuve de déploiement sur Polygon Amoy
- 🔜 Transaction vérifiable sur PolygonScan

### Atelier 2 - InvestmentNFT
- ✅ Contrat ERC-721 complet (413 lignes)
- ✅ Implémentation des standards OpenZeppelin
- ✅ Documentation des cas d'usage DARVEST
- ✅ Justification de l'utilisation des NFTs
- 🔜 Preuve de déploiement sur Polygon Amoy
- 🔜 Mint d'un NFT de démonstration

---

## 🛡️ Avertissement

⚠️ **Projet pédagogique** : Ces smart contracts ont été développés dans un cadre éducatif sur le réseau de test Polygon Amoy. Ils ne doivent pas être déployés sur le mainnet sans audit de sécurité professionnel préalable.

---

## 📚 Ressources

- [Solidity Documentation](https://docs.soliditylang.org/)
- [Hardhat Documentation](https://hardhat.org/)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)
- [Polygon Documentation](https://docs.polygon.technology/)
- [ERC-721 Standard](https://eips.ethereum.org/EIPS/eip-721)

---

## 👨‍💻 Auteur

**Développé dans le cadre du projet DARVEST**  
Ateliers Blockchain - Smart Contracts sur Polygon  
Année : 2026

---

**🚀 La blockchain permet de créer des systèmes financiers transparents, sécurisés et accessibles à tous.**
