import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  FlatList,
  Share,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { 
  Search, 
  MapPin, 
  Phone, 
  Droplets, 
  Filter,
  User,
  Clock,
  Share2,
  Heart,
  Star
} from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useApp } from '@/contexts/AppContext';

export default function SearchScreen() {
  const { colors, isDark } = useTheme();
  const { donors } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBloodGroup, setSelectedBloodGroup] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  const [filteredDonors, setFilteredDonors] = useState<Donor[]>([]);
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad'];

  const handleSearch = () => {
    let filtered = donors;

    if (searchQuery.trim()) {
      filtered = filtered.filter(donor =>
        donor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        donor.location.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedBloodGroup) {
      filtered = filtered.filter(donor => donor.bloodGroup === selectedBloodGroup);
    }

    if (selectedCity) {
      filtered = filtered.filter(donor => donor.city === selectedCity);
    }

    // Sort by availability and distance
    filtered.sort((a, b) => {
      if (a.availability === 'Available' && b.availability !== 'Available') return -1;
      if (a.availability !== 'Available' && b.availability === 'Available') return 1;
      return parseFloat(a.distance) - parseFloat(b.distance);
    });

    setFilteredDonors(filtered);

    if (filtered.length === 0) {
      Alert.alert('No Results', 'No donors found matching your criteria');
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedBloodGroup('');
    setSelectedCity('');
    setFilteredDonors([]);
  };

  const handleContactDonor = (donor: Donor) => {
    if (donor.availability === 'Recently Donated') {
      Alert.alert(
        'Recently Donated',
        `${donor.name} has recently donated blood. They will be eligible to donate again after 3 months.`,
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      'Contact Donor',
      `${donor.name}\n${donor.bloodGroup} • ${donor.location}\nTotal Donations: ${donor.totalDonations}\nRating: ${donor.rating}/5`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Call',
          onPress: () => Alert.alert('Calling', `Calling ${donor.phone}`)
        },
        {
          text: 'Share',
          onPress: () => handleShareDonor(donor)
        },
      ]
    );
  };

  const handleShareDonor = async (donor: Donor) => {
    try {
      const message = `🩸 BLOOD DONOR AVAILABLE 🩸\n\nDonor: ${donor.name}\nBlood Group: ${donor.bloodGroup}\nLocation: ${donor.location}\nContact: ${donor.phone}\nRating: ${donor.rating}/5 ⭐\nTotal Donations: ${donor.totalDonations}\n\nContact them if you need ${donor.bloodGroup} blood donation. Please share to help others! 🙏`;
      
      await Share.share({
        message: message,
        title: 'Blood Donor Information',
      });
    } catch (error) {
      Alert.alert('Error', 'Unable to share at this time');
    }
  };

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'Available':
        return colors.success;
      case 'Recently Donated':
        return colors.warning;
      case 'Not Available':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const renderDonor = ({ item }: { item: Donor }) => (
    <View style={[styles.donorCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.donorHeader}>
        <View style={styles.donorInfo}>
          <Text style={[styles.donorName, { color: colors.text }]}>{item.name}</Text>
          <View style={styles.bloodGroupContainer}>
            <Droplets size={16} color={colors.primary} />
            <Text style={[styles.bloodGroupText, { color: colors.primary }]}>{item.bloodGroup}</Text>
          </View>
          <View style={styles.ratingContainer}>
            <Star size={14} color={colors.warning} fill={colors.warning} />
            <Text style={[styles.ratingText, { color: colors.textSecondary }]}>
              {item.rating} • {item.totalDonations} donations
            </Text>
          </View>
        </View>
        <View style={[styles.availabilityBadge, { backgroundColor: getAvailabilityColor(item.availability) }]}>
          <Text style={styles.availabilityText}>{item.availability}</Text>
        </View>
      </View>

      <View style={styles.donorDetails}>
        <View style={styles.detailRow}>
          <MapPin size={16} color={colors.textSecondary} />
          <Text style={[styles.detailText, { color: colors.textSecondary }]}>{item.location}</Text>
          <Text style={[styles.distanceText, { color: colors.success }]}>{item.distance}</Text>
        </View>
        <View style={styles.detailRow}>
          <Phone size={16} color={colors.textSecondary} />
          <Text style={[styles.detailText, { color: colors.textSecondary }]}>{item.phone}</Text>
        </View>
        <View style={styles.detailRow}>
          <Clock size={16} color={colors.textSecondary} />
          <Text style={[styles.detailText, { color: colors.textSecondary }]}>Last donated: {item.lastDonated}</Text>
        </View>
      </View>

      <View style={styles.donorActions}>
        <TouchableOpacity
          style={[
            styles.contactButton,
            { backgroundColor: colors.primary },
            item.availability === 'Recently Donated' && { backgroundColor: colors.textSecondary }
          ]}
          onPress={() => handleContactDonor(item)}
        >
          <User size={16} color="#FFFFFF" />
          <Text style={styles.contactButtonText}>Contact</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.shareButton, { backgroundColor: colors.success + '20', borderColor: colors.success }]}
          onPress={() => handleShareDonor(item)}
        >
          <Share2 size={16} color={colors.success} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      backgroundColor: colors.primary,
      paddingTop: 50,
      paddingBottom: 20,
      paddingHorizontal: 20,
      alignItems: 'center',
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#FFFFFF',
      marginBottom: 4,
    },
    headerSubtitle: {
      fontSize: 14,
      color: '#FEE2E2',
      textAlign: 'center',
    },
    content: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 20,
    },
    searchSection: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    searchContainer: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 16,
    },
    searchInput: {
      flex: 1,
      backgroundColor: colors.background,
      borderRadius: 8,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 14,
      color: colors.text,
      borderWidth: 1,
      borderColor: colors.border,
    },
    searchButton: {
      backgroundColor: colors.primary,
      borderRadius: 8,
      paddingHorizontal: 16,
      paddingVertical: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    filtersContainer: {
      marginTop: 8,
    },
    filterRow: {
      gap: 16,
    },
    filterContainer: {
      marginBottom: 12,
    },
    filterLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 8,
    },
    filterOptions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    filterOption: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 6,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    filterOptionSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    filterOptionText: {
      fontSize: 14,
      color: colors.text,
      fontWeight: '500',
    },
    filterOptionTextSelected: {
      color: '#FFFFFF',
    },
    clearFiltersButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.error + '20',
      borderWidth: 1,
      borderColor: colors.error,
      borderRadius: 8,
      paddingVertical: 10,
      gap: 4,
      marginTop: 8,
    },
    clearFiltersText: {
      color: colors.error,
      fontWeight: '600',
      fontSize: 14,
    },
    resultsSection: {
      flex: 1,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 16,
    },
    donorsList: {
      paddingBottom: 20,
    },
    donorCard: {
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
      borderWidth: 1,
    },
    donorHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    donorInfo: {
      flex: 1,
    },
    donorName: {
      fontSize: 18,
      fontWeight: '600',
      marginBottom: 4,
    },
    bloodGroupContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginBottom: 4,
    },
    bloodGroupText: {
      fontSize: 16,
      fontWeight: '600',
    },
    ratingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    ratingText: {
      fontSize: 12,
    },
    availabilityBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    availabilityText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    donorDetails: {
      marginBottom: 16,
    },
    detailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
      gap: 8,
    },
    detailText: {
      fontSize: 14,
      flex: 1,
    },
    distanceText: {
      fontSize: 12,
      fontWeight: '600',
    },
    donorActions: {
      flexDirection: 'row',
      gap: 8,
    },
    contactButton: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 8,
      paddingVertical: 12,
      paddingHorizontal: 16,
      flex: 1,
      justifyContent: 'center',
      gap: 4,
    },
    contactButtonText: {
      color: '#FFFFFF',
      fontWeight: '600',
      fontSize: 16,
    },
    shareButton: {
      alignItems: 'center',
      borderWidth: 1,
      borderRadius: 8,
      paddingVertical: 12,
      paddingHorizontal: 16,
      justifyContent: 'center',
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 40,
    },
    emptyStateText: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
      marginTop: 16,
    },
  });

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Find Blood Donors</Text>
        <Text style={styles.headerSubtitle}>Search for donors by location and blood type</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or location"
              placeholderTextColor={colors.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
              <Search size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.filtersContainer}>
            <View style={styles.filterRow}>
              <View style={styles.filterContainer}>
                <Text style={styles.filterLabel}>Blood Group</Text>
                <View style={styles.filterOptions}>
                  {bloodGroups.map((group) => (
                    <TouchableOpacity
                      key={group}
                      style={[
                        styles.filterOption,
                        selectedBloodGroup === group && styles.filterOptionSelected
                      ]}
                      onPress={() => setSelectedBloodGroup(selectedBloodGroup === group ? '' : group)}
                    >
                      <Text style={[
                        styles.filterOptionText,
                        selectedBloodGroup === group && styles.filterOptionTextSelected
                      ]}>
                        {group}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.filterContainer}>
                <Text style={styles.filterLabel}>City</Text>
                <View style={styles.filterOptions}>
                  {cities.map((city) => (
                    <TouchableOpacity
                      key={city}
                      style={[
                        styles.filterOption,
                        selectedCity === city && styles.filterOptionSelected
                      ]}
                      onPress={() => setSelectedCity(selectedCity === city ? '' : city)}
                    >
                      <Text style={[
                        styles.filterOptionText,
                        selectedCity === city && styles.filterOptionTextSelected
                      ]}>
                        {city}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            <TouchableOpacity style={styles.clearFiltersButton} onPress={handleClearFilters}>
              <Filter size={16} color={colors.error} />
              <Text style={styles.clearFiltersText}>Clear Filters</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.resultsSection}>
          <Text style={styles.sectionTitle}>
            Available Donors ({(filteredDonors.length > 0 ? filteredDonors : donors).length})
          </Text>
          
          {(filteredDonors.length > 0 ? filteredDonors : donors).length > 0 ? (
            <FlatList
              data={filteredDonors.length > 0 ? filteredDonors : donors}
              renderItem={renderDonor}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.donorsList}
              scrollEnabled={false}
            />
          ) : (
            <View style={styles.emptyState}>
              <Heart size={48} color={colors.textSecondary} />
              <Text style={styles.emptyStateText}>No donors found</Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}