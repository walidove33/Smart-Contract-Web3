// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title InvestmentTracker
 * @dev Smart contract pour suivre les investissements sur la blockchain
 * 
 * ATELIER 1 - Smart Contract de base
 * 
 * Ce contrat permet de:
 * - Stocker les montants investis par chaque adresse wallet
 * - Consulter les investissements
 * - Gérer les retraits
 * - Restreindre certaines actions au propriétaire (owner)
 */
contract InvestmentTracker {
    
    // ============================================
    // VARIABLES D'ÉTAT (stockées on-chain)
    // ============================================
    
    /**
     * @dev Adresse du propriétaire du contrat (admin)
     * Stocké on-chain pour le contrôle d'accès
     */
    address public owner;
    
    /**
     * @dev Mapping qui associe chaque adresse wallet à son montant investi
     * Structure: address => uint256
     * Exemple: 0x123... => 1000000000000000000 (1 ETH en wei)
     */
    mapping(address => uint256) public investments;
    
    /**
     * @dev Montant total de tous les investissements dans le contrat
     */
    uint256 public totalInvestments;
    
    /**
     * @dev Nombre total d'investisseurs uniques
     */
    uint256 public investorCount;
    
    /**
     * @dev Mapping pour savoir si une adresse a déjà investi
     * Utilisé pour compter les investisseurs uniques
     */
    mapping(address => bool) private hasInvested;
    
    // ============================================
    // ÉVÉNEMENTS (Events)
    // ============================================
    
    /**
     * @dev Émis quand un investissement est effectué
     * Les événements sont stockés dans les logs de la blockchain
     * et peuvent être écoutés par les applications frontend
     */
    event InvestmentMade(
        address indexed investor,
        uint256 amount,
        uint256 timestamp
    );
    
    /**
     * @dev Émis quand un retrait est effectué
     */
    event WithdrawalMade(
        address indexed investor,
        uint256 amount,
        uint256 timestamp
    );
    
    /**
     * @dev Émis quand le propriétaire est transféré
     */
    event OwnershipTransferred(
        address indexed previousOwner,
        address indexed newOwner
    );
    
    // ============================================
    // MODIFICATEURS (Modifiers)
    // ============================================
    
    /**
     * @dev Modificateur pour restreindre l'accès au propriétaire uniquement
     * Utilisé pour les fonctions administratives
     */
    modifier onlyOwner() {
        require(msg.sender == owner, "Seul le proprietaire peut executer cette fonction");
        _;
    }
    
    /**
     * @dev Modificateur pour vérifier qu'un montant est supérieur à zéro
     */
    modifier validAmount() {
        require(msg.value > 0, "Le montant doit etre superieur a zero");
        _;
    }
    
    // ============================================
    // CONSTRUCTEUR
    // ============================================
    
    /**
     * @dev Constructeur appelé lors du déploiement du contrat
     * Définit le déployeur comme propriétaire initial
     */
    constructor() {
        owner = msg.sender;
        emit OwnershipTransferred(address(0), msg.sender);
    }
    
    // ============================================
    // FONCTIONS PUBLIQUES
    // ============================================
    
    /**
     * @dev Fonction pour investir dans le contrat
     * Fonction payable: peut recevoir des ETH/MATIC
     * 
     * Le montant est automatiquement envoyé via msg.value
     * L'adresse de l'investisseur est récupérée via msg.sender
     */
    function invest() public payable validAmount {
        // Si c'est le premier investissement de cette adresse
        if (!hasInvested[msg.sender]) {
            hasInvested[msg.sender] = true;
            investorCount++;
        }
        
        // Ajouter le montant à l'investissement existant
        investments[msg.sender] += msg.value;
        
        // Mettre à jour le total
        totalInvestments += msg.value;
        
        // Émettre l'événement
        emit InvestmentMade(msg.sender, msg.value, block.timestamp);
    }
    
    /**
     * @dev Fonction pour retirer son investissement
     * Seul l'investisseur peut retirer ses propres fonds
     */
    function withdraw() public {
        uint256 amount = investments[msg.sender];
        require(amount > 0, "Aucun investissement a retirer");
        
        // Réinitialiser l'investissement AVANT le transfert
        // (Protection contre les attaques de réentrance)
        investments[msg.sender] = 0;
        totalInvestments -= amount;
        
        // Transférer les fonds
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Echec du transfert");
        
        emit WithdrawalMade(msg.sender, amount, block.timestamp);
    }
    
    /**
     * @dev Fonction pour retirer un montant partiel
     * @param amount Montant à retirer en wei
     */
    function withdrawPartial(uint256 amount) public {
        require(amount > 0, "Le montant doit etre superieur a zero");
        require(investments[msg.sender] >= amount, "Solde insuffisant");
        
        // Déduire le montant
        investments[msg.sender] -= amount;
        totalInvestments -= amount;
        
        // Transférer les fonds
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Echec du transfert");
        
        emit WithdrawalMade(msg.sender, amount, block.timestamp);
    }
    
    // ============================================
    // FONCTIONS DE CONSULTATION (VIEW)
    // ============================================
    
    /**
     * @dev Consulter l'investissement d'une adresse spécifique
     * @param investor Adresse de l'investisseur
     * @return Le montant investi en wei
     * 
     * Fonction view: ne modifie pas l'état, gratuite à appeler
     */
    function getInvestment(address investor) public view returns (uint256) {
        return investments[investor];
    }
    
    /**
     * @dev Consulter son propre investissement
     * @return Le montant investi par msg.sender
     */
    function getMyInvestment() public view returns (uint256) {
        return investments[msg.sender];
    }
    
    /**
     * @dev Obtenir le solde total du contrat
     * @return Le solde en wei
     */
    function getContractBalance() public view returns (uint256) {
        return address(this).balance;
    }
    
    /**
     * @dev Obtenir des statistiques générales
     * @return _totalInvestments Total des investissements
     * @return _investorCount Nombre d'investisseurs
     * @return _contractBalance Solde du contrat
     */
    function getStats() public view returns (
        uint256 _totalInvestments,
        uint256 _investorCount,
        uint256 _contractBalance
    ) {
        return (totalInvestments, investorCount, address(this).balance);
    }
    
    // ============================================
    // FONCTIONS ADMIN (onlyOwner)
    // ============================================
    
    /**
     * @dev Transférer la propriété du contrat
     * @param newOwner Adresse du nouveau propriétaire
     * 
     * Fonction restreinte: seul le propriétaire actuel peut l'appeler
     */
    function transferOwnership(address newOwner) public onlyOwner {
        require(newOwner != address(0), "Nouvelle adresse invalide");
        address oldOwner = owner;
        owner = newOwner;
        emit OwnershipTransferred(oldOwner, newOwner);
    }
    
    /**
     * @dev Fonction d'urgence pour retirer tous les fonds (admin uniquement)
     * À utiliser en cas de problème critique
     */
    function emergencyWithdraw() public onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "Aucun fonds a retirer");
        
        (bool success, ) = owner.call{value: balance}("");
        require(success, "Echec du transfert d'urgence");
    }
    
    // ============================================
    // FONCTION RECEIVE
    // ============================================
    
    /**
     * @dev Fonction appelée quand le contrat reçoit des ETH/MATIC directement
     * Redirige automatiquement vers la fonction invest()
     */
    receive() external payable {
        invest();
    }
    
    /**
     * @dev Fonction fallback appelée si aucune autre fonction ne correspond
     */
    fallback() external payable {
        invest();
    }
}
