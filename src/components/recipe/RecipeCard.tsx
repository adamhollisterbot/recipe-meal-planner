import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Recipe, RecipeDetails } from '../../types/recipe';
import { colors } from '../../constants/colors';
import { layout } from '../../constants/layout';
import { Card } from '../common/Card';

interface RecipeCardProps {
  recipe: Recipe | RecipeDetails;
  onPress: () => void;
  isFavorite?: boolean;
}

export function RecipeCard({ recipe, onPress, isFavorite }: RecipeCardProps) {
  return (
    <Card onPress={onPress} style={styles.card}>
      {recipe.image && (
        <Image source={{ uri: recipe.image }} style={styles.image} />
      )}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>{recipe.title}</Text>
        {isFavorite && <Text style={styles.favorite}>★</Text>}
        {'readyInMinutes' in recipe && (
          <Text style={styles.info}>{recipe.readyInMinutes} min</Text>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: layout.spacing.md,
  },
  image: {
    width: '100%',
    height: 150,
    borderRadius: layout.borderRadius.md,
    marginBottom: layout.spacing.sm,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  favorite: {
    fontSize: 20,
    color: colors.favorite,
    marginLeft: layout.spacing.sm,
  },
  info: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: layout.spacing.xs,
  },
});
