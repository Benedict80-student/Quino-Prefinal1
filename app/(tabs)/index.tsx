import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

type Card = {
  id: string;
  value: number;
  isFlipped: boolean;
  isMatched: boolean;
  seenBefore: boolean;
};

const CARD_VALUES = [1, 2, 3, 4, 5, 6, 7, 8];

function createShuffledBoard(): Card[] {
  const cards: Card[] = CARD_VALUES.flatMap((value) => [
    { id: `${value}-a`, value, isFlipped: false, isMatched: false, seenBefore: false },
    { id: `${value}-b`, value, isFlipped: false, isMatched: false, seenBefore: false },
  ]);

  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  return cards;
}

export default function HomeScreen() {
  const [cards, setCards] = useState<Card[]>(() => createShuffledBoard());
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const matchedCount = useMemo(
    () => cards.filter((card) => card.isMatched).length,
    [cards],
  );

  useEffect(() => {
    if (selectedIds.length !== 2) {
      return;
    }

    const [firstId, secondId] = selectedIds;
    const firstCard = cards.find((card) => card.id === firstId);
    const secondCard = cards.find((card) => card.id === secondId);

    if (!firstCard || !secondCard) {
      return;
    }

    setLocked(true);
    setMoves((current) => current + 1);

    if (firstCard.value === secondCard.value) {
      setCards((currentCards) =>
        currentCards.map((card) =>
          card.id === firstId || card.id === secondId
            ? {
                ...card,
                isMatched: true,
                isFlipped: true,
                seenBefore: true,
              }
            : card,
        ),
      );

      setScore((currentScore) => currentScore + 20);
      setSelectedIds([]);
      setLocked(false);
      return;
    }

    const timeout = setTimeout(() => {
      setCards((currentCards) =>
        currentCards.map((card) =>
          card.id === firstId || card.id === secondId
            ? { ...card, isFlipped: false, seenBefore: true }
            : card,
        ),
      );
      setSelectedIds([]);
      setLocked(false);
    }, 900);

    return () => clearTimeout(timeout);
  }, [cards, selectedIds]);

  const handleCardPress = (card: Card) => {
    if (locked || card.isFlipped || card.isMatched || selectedIds.length === 2) {
      return;
    }

    setCards((currentCards) =>
      currentCards.map((currentCard) =>
        currentCard.id === card.id
          ? {
              ...currentCard,
              isFlipped: true,
              seenBefore: true,
            }
          : currentCard,
      ),
    );

    if (card.seenBefore) {
      setScore((currentScore) => currentScore - 1);
    }

    setSelectedIds((current) => [...current, card.id]);
  };

  const resetGame = () => {
    setCards(createShuffledBoard());
    setSelectedIds([]);
    setScore(0);
    setMoves(0);
    setLocked(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.root}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Memory Card Game</ThemedText>
      </ThemedView>

      <ThemedView style={styles.statsRow}>
        <ThemedView style={styles.statCard}>
          <ThemedText type="subtitle">Score</ThemedText>
          <ThemedText type="defaultSemiBold">{score}</ThemedText>
        </ThemedView>
        <ThemedView style={styles.statCard}>
          <ThemedText type="subtitle">Moves</ThemedText>
          <ThemedText type="defaultSemiBold">{moves}</ThemedText>
        </ThemedView>
      </ThemedView>

      <View style={styles.grid}>
        {cards.map((card) => {
          const isVisible = card.isFlipped || card.isMatched;
          return (
            <Pressable
              key={card.id}
              onPress={() => handleCardPress(card)}
              style={({ pressed }) => [
                styles.card,
                isVisible ? styles.cardVisible : styles.cardHidden,
                pressed && !card.isMatched ? styles.cardPressed : undefined,
              ]}
              disabled={locked || card.isFlipped || card.isMatched}
            >
              <ThemedText
                style={styles.cardText}
                type="title"
              >
                {isVisible ? card.value : ''}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      <ThemedView style={styles.footer}>
        {matchedCount === cards.length ? (
          <ThemedView style={styles.completeBox}>
            <ThemedText type="subtitle">Congratulations!</ThemedText>
            <ThemedText>You matched every card.</ThemedText>
            <Pressable onPress={resetGame} style={styles.resetButton}>
              <ThemedText type="defaultSemiBold" style={styles.resetText}>
                Restart Game
              </ThemedText>
            </Pressable>
          </ThemedView>
        ) : (
          <ThemedText>
            {locked || selectedIds.length === 2
              ? 'Hold on while cards are checking...'
              : 'Flip two cards to find a match.'}
          </ThemedText>
        )}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    padding: 16,
    gap: 16,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 4,
  },
  statsRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff10',
    borderRadius: 18,
    padding: 16,
    minHeight: 90,
    justifyContent: 'center',
    alignItems: 'center',
  },
  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  card: {
    width: '22%',
    aspectRatio: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 72,
    marginBottom: 12,
  },
  cardHidden: {
    backgroundColor: '#d9d9d9',
  },
  cardVisible: {
    backgroundColor: '#ffffff',
  },
  cardPressed: {
    opacity: 0.7,
  },
  cardText: {
    fontSize: 28,
    fontWeight: '700',
  },
  footer: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 12,
  },
  completeBox: {
    width: '100%',
    backgroundColor: '#dff6d9',
    borderRadius: 18,
    padding: 18,
    alignItems: 'center',
    gap: 8,
  },
  resetButton: {
    marginTop: 12,
    backgroundColor: '#1E90FF',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  resetText: {
    color: '#ffffff',
  },
});
