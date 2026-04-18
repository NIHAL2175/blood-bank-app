import React, { useState, useEffect } from 'react';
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
  Modal,
  RefreshControl,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Search, MapPin, Phone, Droplets, Clock, Eye, X, Heart, Share2, Filter, Plus, User, Calendar, CircleCheck as CheckCircle } from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useApp } from '@/contexts/AppContext';
import { useLocalSearchParams, useFocusEffect } from 'expo-router';

export default function RequestsScreen() {
  const { colors, isDark } = useTheme();
  const { bloodRequests, getUrgentCases, getBloodRequests } = useApp();
  const params = useLocalSearchParams();
  const [searchCity, setSearchCity] = useState('');
  const [selectedBloodGroup, setSelectedBloodGroup] = useState('');
  const [filteredRequests, setFilteredRequests] = useState<any[]>([]);
  const [showUrgentOnly, setShowUrgentOnly] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const urgencyLevels: ('Low' | 'Medium' | 'High')[] = ['Low', 'Medium', 'High'];

  // Handle navigation parameters
  useEffect(() => {
    if (params.showUrgentOnly === 'true') {
      setShowUrgentOnly(true);
    } else {
      setShowUrgentOnly(false);
    }
  }, [params]);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      const refreshData = async () => {
        try {
          const requestsResult = await getBloodRequests();
          if (requestsResult.success) {
            // The context will automatically update with new data
            console.log('Refreshed blood requests:', requestsResult.requests.length);
          }
        } catch (error) {
          console.error('Error refreshing data:', error);
        }
      };
      
      refreshData();
    }, [getBloodRequests])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      const requestsResult = await getBloodRequests();
      if (requestsResult.success) {
        console.log('Pull-to-refresh: Updated blood requests:', requestsResult.requests.length);
      }
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSearch = () => {
    let filtered = bloodRequests;

    if (searchCity.trim()) {
      filtered = filtered.filter(request =>
        request.city.toLowerCase().includes(searchCity.toLowerCase())
      );
    }

    if (selectedBloodGroup) {
      filtered = filtered.filter(request => request.bloodGroup === selectedBloodGroup);
    }

    setFilteredRequests(filtered);

    if (filtered.length === 0) {
      Alert.alert('No Results', 'No blood requests found matching your criteria');
    }
  };

  const handleClearFilters = () => {
    setSearchCity('');
    setSelectedBloodGroup('');
    setFilteredRequests([]);
  };

  const handleViewDetails = (request: any) => {
    Alert.alert(
      'Request Details',
      `Patient: ${request.patientName}\nBlood Group: ${request.bloodGroup}\nHospital: ${request.hospitalName}\nPhone: ${request.contactPhone}\nUnits Needed: ${request.unitsNeeded}\nUrgency: ${request.urgency}\nLocation: ${request.location}`,
      [
        { text: 'Call Now', onPress: () => Alert.alert('Calling', `Calling ${request.contactPhone}`) },
        { text: 'Share', onPress: () => handleShare(request) },
        { text: 'Close', style: 'cancel' },
      ]
    );
  };

  const handleShare = async (request: any) => {
    try {
      const message = `🩸 URGENT BLOOD NEEDED 🩸\n\nPatient: ${request.patientName}\nBlood Group: ${request.bloodGroup}\nHospital: ${request.hospitalName}\nLocation: ${request.location}\nUnits Needed: ${request.unitsNeeded}\nUrgency: ${request.urgency}\nContact: ${request.contactPhone}\n\nPlease share if you can help or know someone who can donate. Every share can save a life! 🙏`;
      
      await Share.share({
        message: message,
        title: 'Blood Donation Request',
      });
    } catch (error) {
      Alert.alert('Error', 'Unable to share at this time');
    }
  };



  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'High':
        return colors.error;
      case 'Medium':
        return colors.warning;
      case 'Low':
        return colors.success;
      default:
        return colors.textSecondary;
    }
  };

  const renderBloodRequest = ({ item }: { item: any }) => (
    <View style={[styles.requestCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.requestHeader}>
        <View style={styles.requestInfo}>
          <Text style={[styles.requestName, { color: colors.text }]}>{item.patientName}</Text>
          <View style={styles.bloodGroupContainer}>
            <Droplets size={16} color={colors.primary} />
            <Text style={[styles.bloodGroupText, { color: colors.primary }]}>{item.bloodGroup}</Text>
          </View>
        </View>
        <View style={[styles.urgencyBadge, { backgroundColor: getUrgencyColor(item.urgency) }]}>
          <Text style={styles.urgencyText}>{item.urgency}</Text>
        </View>
      </View>

      <View style={styles.requestDetails}>
        <View style={styles.detailRow}>
          <MapPin size={16} color={colors.textSecondary} />
          <Text style={[styles.detailText, { color: colors.textSecondary }]}>{item.location}</Text>
        </View>
        <View style={styles.detailRow}>
          <Phone size={16} color={colors.textSecondary} />
          <Text style={[styles.detailText, { color: colors.textSecondary }]}>{item.contactPhone}</Text>
        </View>
        <View style={styles.detailRow}>
          <Clock size={16} color={colors.textSecondary} />
          <Text style={[styles.detailText, { color: colors.textSecondary }]}>Needed by: {item.requestedDate}</Text>
        </View>
        <View style={styles.detailRow}>
          <Droplets size={16} color={colors.textSecondary} />
          <Text style={[styles.detailText, { color: colors.textSecondary }]}>Units needed: {item.unitsNeeded}</Text>
        </View>
      </View>

      <View style={styles.requestActions}>
        <TouchableOpacity
          style={[styles.viewButton, { backgroundColor: colors.secondary + '20', borderColor: colors.secondary }]}
          onPress={() => handleViewDetails(item)}
        >
          <Eye size={16} color={colors.secondary} />
          <Text style={[styles.viewButtonText, { color: colors.secondary }]}>View Details</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.shareButton, { backgroundColor: colors.success + '20', borderColor: colors.success }]}
          onPress={() => handleShare(item)}
        >
          <Share2 size={16} color={colors.success} />
          <Text style={[styles.shareButtonText, { color: colors.success }]}>Share</Text>
        </TouchableOpacity>
      </View>
    </View>
  );



  const renderAvailableTab = () => (
    <ScrollView 
      style={styles.tabContent} 
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.searchSection}>
        <Text style={styles.sectionTitle}>Find Blood Requests</Text>
        
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Enter City"
            placeholderTextColor={colors.textSecondary}
            value={searchCity}
            onChangeText={setSearchCity}
          />
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
            <Search size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.filtersContainer}>
          <Text style={styles.filterLabel}>Filter by Blood Group:</Text>
          <View style={styles.bloodGroupFilters}>
            {bloodGroups.map((group) => (
              <TouchableOpacity
                key={group}
                style={[
                  styles.bloodGroupFilter,
                  selectedBloodGroup === group && styles.bloodGroupFilterSelected
                ]}
                onPress={() => setSelectedBloodGroup(selectedBloodGroup === group ? '' : group)}
              >
                <Text style={[
                  styles.bloodGroupFilterText,
                  selectedBloodGroup === group && styles.bloodGroupFilterTextSelected
                ]}>
                  {group}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.clearFiltersButton} onPress={handleClearFilters}>
            <Filter size={16} color={colors.error} />
            <Text style={styles.clearFiltersText}>Clear Filters</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.requestsSection}>
        <Text style={styles.sectionTitle}>
          {showUrgentOnly 
            ? `Urgent Cases (${getUrgentCases().length})`
            : filteredRequests.length > 0 
              ? `Blood Requests in ${searchCity} (${filteredRequests.length})`
              : `All Blood Requests (${bloodRequests.length})`
          }
        </Text>
        
        {(() => {
          let displayRequests = showUrgentOnly ? getUrgentCases() : 
                               filteredRequests.length > 0 ? filteredRequests : bloodRequests;
          return displayRequests.length > 0 ? (
          <FlatList
            data={displayRequests}
            renderItem={renderBloodRequest}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.requestsList}
            scrollEnabled={false}
          />
          ) : (
          <View style={styles.emptyState}>
            <Heart size={48} color={colors.textSecondary} />
            <Text style={styles.emptyStateText}>No blood requests found</Text>
          </View>
          );
        })()}
      </View>
    </ScrollView>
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
    tabContent: {
      flex: 1,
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
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 16,
    },

    sectionSubtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 20,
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
      fontSize: 16,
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
      marginBottom: 12,
    },
    filterLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 8,
    },
    bloodGroupFilters: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 12,
    },
    bloodGroupFilter: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 6,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    bloodGroupFilterSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    bloodGroupFilterText: {
      fontSize: 14,
      color: colors.text,
      fontWeight: '500',
    },
    bloodGroupFilterTextSelected: {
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
    },
    clearFiltersText: {
      color: colors.error,
      fontWeight: '600',
      fontSize: 14,
    },
    requestsSection: {
      flex: 1,
    },
    requestsList: {
      paddingBottom: 20,
    },
    requestCard: {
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
    requestHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    requestInfo: {
      flex: 1,
    },
    requestName: {
      fontSize: 18,
      fontWeight: '600',
      marginBottom: 4,
    },
    bloodGroupContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    bloodGroupText: {
      fontSize: 16,
      fontWeight: '600',
    },
    urgencyBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    urgencyText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    requestDetails: {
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
    requestActions: {
      flexDirection: 'row',
      gap: 8,
    },
    viewButton: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 8,
      flex: 1,
      justifyContent: 'center',
      gap: 4,
    },
    viewButtonText: {
      fontWeight: '600',
      fontSize: 12,
    },
    shareButton: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 8,
      flex: 1,
      justifyContent: 'center',
      gap: 4,
    },
    shareButtonText: {
      fontWeight: '600',
      fontSize: 12,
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
    createSection: {
      flex: 1,
    },
    createRequestButton: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 12,
      paddingVertical: 16,
      justifyContent: 'center',
      gap: 8,
      marginBottom: 20,
    },
    createRequestButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    createFormCard: {
      borderRadius: 12,
      marginBottom: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    createFormHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderBottomWidth: 1,
    },
    createFormTitle: {
      fontSize: 20,
      fontWeight: '600',
    },
    createFormCloseButton: {
      padding: 8,
      borderRadius: 8,
    },
    infoCard: {
      borderRadius: 12,
      padding: 16,
      marginBottom: 20,
    },
    infoTitle: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 12,
    },
    infoText: {
      fontSize: 14,
      marginBottom: 4,
    },
    urgentCasesSection: {
      borderRadius: 12,
      padding: 16,
    },
    urgentTitle: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 12,
    },
    urgentCase: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
    },
    urgentCaseInfo: {
      flex: 1,
    },
    urgentCaseName: {
      fontSize: 14,
      fontWeight: '600',
      marginBottom: 2,
    },
    urgentCaseDetails: {
      fontSize: 12,
    },
    urgentBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
    },
    urgentBadgeText: {
      fontSize: 10,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    modalContainer: {
      flex: 1,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderBottomWidth: 1,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: '600',
    },
    modalCloseButton: {
      padding: 8,
      borderRadius: 8,
    },
    modalContent: {
      flex: 1,
      padding: 20,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 4,
      marginBottom: 16,
      borderWidth: 1,
    },
    inputIcon: {
      marginRight: 12,
    },
    input: {
      flex: 1,
      fontSize: 16,
      paddingVertical: 16,
    },
    bloodGroupSection: {
      marginBottom: 16,
    },
    bloodGroupLabel: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 12,
    },
    bloodGroupGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    bloodGroupButton: {
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 16,
      paddingVertical: 12,
      minWidth: 60,
      alignItems: 'center',
    },
    bloodGroupButtonText: {
      fontSize: 14,
      fontWeight: '600',
    },
    urgencyContainer: {
      marginBottom: 16,
    },
    urgencyLabel: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 12,
    },
    urgencyOptions: {
      flexDirection: 'row',
      gap: 12,
    },
    urgencyButton: {
      flex: 1,
      borderWidth: 2,
      borderRadius: 8,
      paddingVertical: 12,
      alignItems: 'center',
    },
    urgencyButtonText: {
      fontSize: 16,
      fontWeight: '600',
    },
    submitButton: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 12,
      paddingVertical: 16,
      justifyContent: 'center',
      gap: 8,
      marginTop: 8,
    },
    submitButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
  });

  return (
    <View style={styles.container} key={`${params.showUrgentOnly}`}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Blood Request</Text>
        <Text style={styles.headerSubtitle}>Find available blood requests</Text>
      </View>

      <View style={styles.content}>
        {renderAvailableTab()}
      </View>
    </View>
  );
}