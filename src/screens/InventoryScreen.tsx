import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { Button } from '../components/common/Button';
import { useInventory } from '../contexts/InventoryContext';
import { colors } from '../constants/colors';
import { layout } from '../constants/layout';
import { StorageLocation } from '../types/inventory';

export function InventoryScreen() {
  const { items, addItem, removeItem } = useInventory();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    quantity: '1',
    unit: 'piece',
    location: 'pantry' as StorageLocation,
  });

  const handleAddItem = () => {
    if (!newItem.name.trim()) {
      Alert.alert('Error', 'Please enter an item name');
      return;
    }

    addItem({
      name: newItem.name.trim(),
      quantity: parseFloat(newItem.quantity) || 1,
      unit: newItem.unit,
      category: 'pantry',
      expirationDate: null,
      location: newItem.location,
    });

    setNewItem({ name: '', quantity: '1', unit: 'piece', location: 'pantry' });
    setShowAddForm(false);
  };

  const handleRemove = (id: string, name: string) => {
    Alert.alert(
      'Remove Item',
      `Remove ${name} from inventory?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => removeItem(id) },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Inventory</Text>
        <Text style={styles.count}>{items.length} items</Text>
        <Button
          title={showAddForm ? 'Cancel' : '+ Add Item'}
          onPress={() => setShowAddForm(!showAddForm)}
          variant={showAddForm ? 'outline' : 'primary'}
          style={styles.addButton}
        />
      </View>

      {showAddForm && (
        <View style={styles.addForm}>
          <TextInput
            style={styles.input}
            placeholder="Item name"
            value={newItem.name}
            onChangeText={(text) => setNewItem({ ...newItem, name: text })}
          />
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.quantityInput]}
              placeholder="Qty"
              keyboardType="numeric"
              value={newItem.quantity}
              onChangeText={(text) => setNewItem({ ...newItem, quantity: text })}
            />
            <TextInput
              style={[styles.input, styles.unitInput]}
              placeholder="Unit"
              value={newItem.unit}
              onChangeText={(text) => setNewItem({ ...newItem, unit: text })}
            />
          </View>
          <Button title="Add to Inventory" onPress={handleAddItem} variant="secondary" />
        </View>
      )}

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            No items in inventory. Add items to track what you have!
          </Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemDetails}>
                  {item.quantity} {item.unit} • {item.location}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => handleRemove(item.id, item.name)}
              >
                <Text style={styles.removeText}>×</Text>
              </TouchableOpacity>
            </View>
          )}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: layout.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  count: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: layout.spacing.xs,
    marginBottom: layout.spacing.md,
  },
  addButton: {
    marginTop: layout.spacing.sm,
  },
  addForm: {
    padding: layout.spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: layout.borderRadius.md,
    padding: layout.spacing.sm,
    fontSize: 16,
    marginBottom: layout.spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: layout.spacing.sm,
  },
  quantityInput: {
    flex: 1,
  },
  unitInput: {
    flex: 1,
  },
  list: {
    padding: layout.spacing.md,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: layout.spacing.md,
    borderRadius: layout.borderRadius.md,
    marginBottom: layout.spacing.sm,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  itemDetails: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: layout.spacing.xs,
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: {
    fontSize: 24,
    color: colors.background,
    fontWeight: 'bold',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: layout.spacing.xl,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
