// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title InvestmentNFT
 * @dev Smart contract NFT pour représenter des parts d'investissement
 * 
 * ATELIER 2 - Smart Contract + NFT
 * 
 * Ce contrat permet de:
 * - Créer (mint) des NFTs représentant des parts d'investissement
 * - Associer chaque NFT à une adresse wallet
 * - Stocker les détails de l'investissement lié au NFT
 * - Transférer les NFTs entre wallets (transfert de propriété)
 * 
 * Utilise les standards OpenZeppelin:
 * - ERC721: Standard de base pour les NFTs
 * - ERC721Enumerable: Permet de lister tous les NFTs
 * - Ownable: Gestion du propriétaire du contrat
 */
contract InvestmentNFT is ERC721, ERC721Enumerable, Ownable {
    
    // ============================================
    // STRUCTURES DE DONNÉES
    // ============================================
    
    /**
     * @dev Structure pour stocker les détails d'un investissement
     * Associée à chaque NFT
     */
    struct InvestmentDetails {
        uint256 amount;           // Montant investi (en wei)
        uint256 timestamp;        // Date de l'investissement
        string investmentType;    // Type d'investissement (ex: "Action", "Obligation")
        bool isActive;            // Si l'investissement est toujours actif
    }
    
    // ============================================
    // VARIABLES D'ÉTAT
    // ============================================
    
    /**
     * @dev Compteur pour les IDs des tokens
     * Chaque nouveau NFT aura un ID unique incrémenté
     */
    uint256 private _nextTokenId;
    
    /**
     * @dev Mapping: ID du token => Détails de l'investissement
     * Associe chaque NFT à ses informations d'investissement
     */
    mapping(uint256 => InvestmentDetails) public tokenInvestments;
    
    /**
     * @dev Montant minimum requis pour mint un NFT
     */
    uint256 public minimumInvestment;
    
    /**
     * @dev Total des investissements représentés par les NFTs
     */
    uint256 public totalInvestedValue;
    
    // ============================================
    // ÉVÉNEMENTS
    // ============================================
    
    /**
     * @dev Émis quand un nouveau NFT d'investissement est créé
     */
    event InvestmentNFTMinted(
        uint256 indexed tokenId,
        address indexed investor,
        uint256 amount,
        string investmentType
    );
    
    /**
     * @dev Émis quand un investissement est désactivé
     */
    event InvestmentDeactivated(
        uint256 indexed tokenId,
        address indexed owner
    );
    
    /**
     * @dev Émis quand le montant minimum est modifié
     */
    event MinimumInvestmentChanged(
        uint256 oldAmount,
        uint256 newAmount
    );
    
    // ============================================
    // CONSTRUCTEUR
    // ============================================
    
    /**
     * @dev Constructeur du contrat NFT
     * Initialise le nom et le symbole du NFT
     * 
     * @param _minimumInvestment Montant minimum requis pour mint un NFT (en wei)
     */
    constructor(uint256 _minimumInvestment) 
        ERC721("DARVEST Investment NFT", "DINV")
        Ownable(msg.sender)
    {
        minimumInvestment = _minimumInvestment;
        _nextTokenId = 1; // Commence à 1 (0 est réservé pour null)
    }
    
    // ============================================
    // FONCTIONS PRINCIPALES
    // ============================================
    
    /**
     * @dev Mint un nouveau NFT d'investissement
     * 
     * Le NFT représente une part dans le projet DARVEST
     * Chaque NFT est unique et associé à un montant investi
     * 
     * @param investmentType Type d'investissement (ex: "Action", "Part sociale")
     * 
     * Fonction payable: nécessite d'envoyer des MATIC
     */
    function mintInvestmentNFT(string memory investmentType) 
        public 
        payable 
        returns (uint256) 
    {
        require(msg.value >= minimumInvestment, "Montant insuffisant pour mint un NFT");
        
        // Récupérer le prochain ID disponible
        uint256 tokenId = _nextTokenId++;
        
        // Mint le NFT à l'adresse de l'investisseur
        _safeMint(msg.sender, tokenId);
        
        // Stocker les détails de l'investissement
        tokenInvestments[tokenId] = InvestmentDetails({
            amount: msg.value,
            timestamp: block.timestamp,
            investmentType: investmentType,
            isActive: true
        });
        
        // Mettre à jour le total investi
        totalInvestedValue += msg.value;
        
        // Émettre l'événement
        emit InvestmentNFTMinted(tokenId, msg.sender, msg.value, investmentType);
        
        return tokenId;
    }
    
    /**
     * @dev Mint un NFT pour une autre adresse (admin only)
     * Utile pour les transferts ou allocations spéciales
     * 
     * @param to Adresse du bénéficiaire
     * @param investmentType Type d'investissement
     */
    function mintInvestmentNFTTo(address to, string memory investmentType) 
        public 
        payable 
        onlyOwner 
        returns (uint256) 
    {
        require(msg.value >= minimumInvestment, "Montant insuffisant");
        
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        
        tokenInvestments[tokenId] = InvestmentDetails({
            amount: msg.value,
            timestamp: block.timestamp,
            investmentType: investmentType,
            isActive: true
        });
        
        totalInvestedValue += msg.value;
        emit InvestmentNFTMinted(tokenId, to, msg.value, investmentType);
        
        return tokenId;
    }
    
    // ============================================
    // FONCTIONS DE CONSULTATION
    // ============================================
    
    /**
     * @dev Obtenir les détails d'un investissement par ID de token
     * @param tokenId ID du NFT
     * @return amount Montant investi en wei
     * @return timestamp Date de l'investissement
     * @return investmentType Type d'investissement
     * @return isActive Si l'investissement est actif
     * @return currentOwner Propriétaire actuel du NFT
     */
    function getInvestmentDetails(uint256 tokenId) 
        public 
        view 
        returns (
            uint256 amount,
            uint256 timestamp,
            string memory investmentType,
            bool isActive,
            address currentOwner
        ) 
    {
        require(_ownerOf(tokenId) != address(0), "Token inexistant");
        
        InvestmentDetails memory details = tokenInvestments[tokenId];
        return (
            details.amount,
            details.timestamp,
            details.investmentType,
            details.isActive,
            ownerOf(tokenId)
        );
    }
    
    /**
     * @dev Obtenir tous les NFTs possédés par une adresse
     * @param investor Adresse de l'investisseur
     * @return Tableau des IDs de tokens possédés
     */
    function getInvestorNFTs(address investor) 
        public 
        view 
        returns (uint256[] memory) 
    {
        uint256 balance = balanceOf(investor);
        uint256[] memory tokenIds = new uint256[](balance);
        
        for (uint256 i = 0; i < balance; i++) {
            tokenIds[i] = tokenOfOwnerByIndex(investor, i);
        }
        
        return tokenIds;
    }
    
    /**
     * @dev Calculer la valeur totale investie par une adresse
     * @param investor Adresse de l'investisseur
     * @return Valeur totale de tous ses NFTs actifs
     */
    function getTotalInvestedByAddress(address investor) 
        public 
        view 
        returns (uint256) 
    {
        uint256[] memory tokenIds = getInvestorNFTs(investor);
        uint256 total = 0;
        
        for (uint256 i = 0; i < tokenIds.length; i++) {
            if (tokenInvestments[tokenIds[i]].isActive) {
                total += tokenInvestments[tokenIds[i]].amount;
            }
        }
        
        return total;
    }
    
    /**
     * @dev Obtenir le nombre total de NFTs mintés
     * @return Nombre total de NFTs
     */
    function getTotalNFTs() public view returns (uint256) {
        return _nextTokenId - 1;
    }
    
    /**
     * @dev Obtenir des statistiques globales
     */
    function getGlobalStats() 
        public 
        view 
        returns (
            uint256 totalNFTs,
            uint256 totalValue,
            uint256 minInvestment
        ) 
    {
        return (
            getTotalNFTs(),
            totalInvestedValue,
            minimumInvestment
        );
    }
    
    // ============================================
    // FONCTIONS ADMIN
    // ============================================
    
    /**
     * @dev Modifier le montant minimum d'investissement
     * @param newMinimum Nouveau montant minimum (en wei)
     */
    function setMinimumInvestment(uint256 newMinimum) 
        public 
        onlyOwner 
    {
        uint256 oldMinimum = minimumInvestment;
        minimumInvestment = newMinimum;
        emit MinimumInvestmentChanged(oldMinimum, newMinimum);
    }
    
    /**
     * @dev Désactiver un investissement (par exemple, après remboursement)
     * Le NFT reste dans le wallet mais est marqué comme inactif
     * 
     * @param tokenId ID du token à désactiver
     */
    function deactivateInvestment(uint256 tokenId) 
        public 
        onlyOwner 
    {
        require(_ownerOf(tokenId) != address(0), "Token inexistant");
        tokenInvestments[tokenId].isActive = false;
        emit InvestmentDeactivated(tokenId, ownerOf(tokenId));
    }
    
    /**
     * @dev Retirer les fonds du contrat (admin only)
     * Pour transférer les investissements vers le projet
     */
    function withdrawFunds() public onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "Aucun fond a retirer");
        
        (bool success, ) = owner().call{value: balance}("");
        require(success, "Echec du transfert");
    }
    
    // ============================================
    // MÉTADONNÉES NFT
    // ============================================
    
    /**
     * @dev Retourne l'URI des métadonnées du token
     * Dans un vrai projet, ceci pointerait vers un serveur IPFS
     * 
     * @param tokenId ID du token
     * @return URI des métadonnées
     */
    function tokenURI(uint256 tokenId) 
        public 
        view 
        override 
        returns (string memory) 
    {
        require(_ownerOf(tokenId) != address(0), "Token inexistant");
        
        // Dans un projet réel, retourner une URL IPFS
        // Exemple: "ipfs://QmXXX.../1.json"
        return string(abi.encodePacked(
            "https://api.darvest.io/nft/",
            Strings.toString(tokenId)
        ));
    }
    
    // ============================================
    // FONCTIONS OVERRIDES REQUISES
    // ============================================
    
    /**
     * @dev Override requis par Solidity pour les héritages multiples
     */
    function _update(address to, uint256 tokenId, address auth)
        internal
        override(ERC721, ERC721Enumerable)
        returns (address)
    {
        return super._update(to, tokenId, auth);
    }

    /**
     * @dev Override requis par Solidity pour les héritages multiples
     */
    function _increaseBalance(address account, uint128 value)
        internal
        override(ERC721, ERC721Enumerable)
    {
        super._increaseBalance(account, value);
    }

    /**
     * @dev Override requis par Solidity pour les héritages multiples
     */
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721Enumerable)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
    
    // ============================================
    // FONCTION RECEIVE
    // ============================================
    
    /**
     * @dev Fonction appelée quand le contrat reçoit des MATIC directement
     * Mint automatiquement un NFT "Standard"
     */
    receive() external payable {
        mintInvestmentNFT("Standard");
    }
}
