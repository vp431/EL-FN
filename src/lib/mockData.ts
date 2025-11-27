import { Token } from '@/types/token';

const assetNames = [
    'Apple', 'decembear', 'Qf Quantum future', 'SBTS Shark Bitton Tech Stack', 'SBW $AM THE BEER WIZARD',
    'foss ai', 'chimp', '$MYRO Myro', 'MTYMAX Multi-Tx Max',
    'Lawrence Jail Lawrence Reed', 'NVIDIA', 'MOLINA Jail Teresa Molina', 'Bitcoin', 'Ethereum', 'Solana'
];

const assetSymbols = [
    'AAPL', 'BEAR', 'QF', 'SBTS', 'SBW', 'FOSS', 'CHIMP', 'MYRO', 'MTY', 'LAW', 'NVDA', 'MOL', 'BTC', 'ETH', 'SOL'
];

const buildRandomToken = (idx: number, categoryType: 'new-pairs' | 'final-stretch' | 'migrated'): Token => {
    const labelIdx = idx % assetNames.length;
    const assetName = assetNames[labelIdx];
    const assetSymbol = assetSymbols[labelIdx];

    return {
        id: `token-${categoryType}-${idx}`,
        name: assetName,
        symbol: assetSymbol,
        logoUrl: `https://api.dicebear.com/7.x/identicon/svg?seed=${categoryType}-${idx}`,
        price: Math.random() * 100,
        priceChange: (Math.random() * 200) - 100,
        change24h: (Math.random() * 200) - 100,
        marketCap: categoryType === 'new-pairs' ? Math.random() * 5000000 : Math.random() * 100000000,
        volume24h: Math.random() * 50000,
        liquidity: Math.random() * 100000,
        holders: Math.floor(Math.random() * 100),
        replies: Math.floor(Math.random() * 10),
        likes: Math.floor(Math.random() * 20),
        views: Math.floor(Math.random() * 100),
        createdAt: new Date(Date.now() - Math.random() * 3600000).toISOString(),
        category: categoryType,
        chain: 'SOL',
        isNew: categoryType === 'new-pairs',
        isVerified: Math.random() > 0.5,
        bondingValue: categoryType !== 'migrated' ? (Math.random() * 200 - 100) : undefined,
        virtualCurve: categoryType === 'migrated' ? `${(Math.random() * 100).toFixed(1)}%` : undefined,
    };
};

export const MOCK_TOKENS: Token[] = [
    ...Array.from({ length: 20 }, (_, idx) => buildRandomToken(idx, 'new-pairs')),
    ...Array.from({ length: 20 }, (_, idx) => buildRandomToken(idx, 'final-stretch')),
    ...Array.from({ length: 20 }, (_, idx) => buildRandomToken(idx, 'migrated')),
];
