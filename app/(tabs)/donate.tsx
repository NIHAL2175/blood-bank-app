import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Droplets, Heart, MapPin, Phone, Calendar, User, CircleCheck as CheckCircle, Activity, Award, History } from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';

export default function DonateScreen() {
  const { colors, isDark } = useTheme();
  const [donorData, setDonorData] = useState({
    name: global.userData?.firstName + ' ' + global.userData?.lastName || 'John Doe',
    bloodGroup: global.userData?.bloodGroup || 'A+',
    phone: global.userData?.mobile || '9876543210',
    location: global.userData?.city + ', ' + global.userData?.state || 'Mumbai, Maharashtra',
    lastDonated: 'Never',
    isAvailable: true,
  });

  const [activeTab, setActiveTab] = useState<'donor'>('donor');

  const handleAvailabilityToggle = (value: boolean) => {
    setDonorData(prev => ({ ...prev, isAvailable: value }));
    Alert.alert(
      'Availability Updated',
      `You are now ${value ? 'available' : 'unavailable'} for blood donation.`
    );
  };

  const handleDonateNow = () => {
    Alert.alert(
      'Ready to Donate?',
      'Thank you for your willingness to donate blood! We will connect you with nearby blood banks and hospitals.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Find Blood Banks',
          onPress: () => Alert.alert('Success', 'We will notify you when a blood bank needs your blood type.')
        }
      ]
    );
  };

  const handleDonationHistory = () => {
    Alert.alert(
      'Donation History',
      `🩸 Your Donation Journey 🩸\n\n📊 Total Donations: 0\n📅 Last Donation: Never\n⏰ Next Eligible: Ready to donate!\n🩸 Blood Type: ${donorData.bloodGroup}\n✅ Status: ${donorData.isAvailable ? 'Available' : 'Unavailable'}\n\n🌟 As a new donor, you can:\n• Save up to 3 lives with one donation\n• Get free health checkup\n• Join our life-saving community\n• Earn achievement badges\n\nReady to start your donation journey?`,
      [
        { text: 'Maybe Later', style: 'cancel' },
        { text: 'Start Donating', onPress: handleDonateNow }
      ]
    );
  };

  const renderDonorTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <View style={[styles.donorCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.donorHeader}>
          <View style={styles.donorInfo}>
            <Text style={[styles.donorName, { color: colors.text }]}>{donorData.name}</Text>
            <View style={styles.bloodGroupContainer}>
              <Droplets size={20} color={colors.primary} />
              <Text style={[styles.bloodGroupText, { color: colors.primary }]}>{donorData.bloodGroup}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: donorData.isAvailable ? colors.success : colors.error }]}>
            <Text style={styles.statusText}>
              {donorData.isAvailable ? 'Available' : 'Unavailable'}
            </Text>
          </View>
        </View>

        <View style={styles.donorDetails}>
          <View style={styles.detailRow}>
            <Phone size={16} color={colors.textSecondary} />
            <Text style={[styles.detailText, { color: colors.textSecondary }]}>{donorData.phone}</Text>
          </View>
          <View style={styles.detailRow}>
            <MapPin size={16} color={colors.textSecondary} />
            <Text style={[styles.detailText, { color: colors.textSecondary }]}>{donorData.location}</Text>
          </View>
          <View style={styles.detailRow}>
            <Calendar size={16} color={colors.textSecondary} />
            <Text style={[styles.detailText, { color: colors.textSecondary }]}>Last donated: {donorData.lastDonated}</Text>
          </View>
        </View>

        <View style={styles.availabilityContainer}>
          <Text style={[styles.availabilityLabel, { color: colors.text }]}>Available for donation</Text>
          <Switch
            value={donorData.isAvailable}
            onValueChange={handleAvailabilityToggle}
            trackColor={{ false: colors.border, true: colors.primary + '40' }}
            thumbColor={donorData.isAvailable ? colors.primary : colors.textSecondary}
          />
        </View>
      </View>

      <View style={[styles.actionsCard, { backgroundColor: colors.surface }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Quick Actions</Text>
        
        <TouchableOpacity 
          style={[styles.primaryActionButton, { backgroundColor: colors.primary }]}
          onPress={handleDonateNow}
        >
          <Droplets size={24} color="#FFFFFF" />
          <View style={styles.actionButtonText}>
            <Text style={styles.primaryActionTitle}>Donate Blood Now</Text>
            <Text style={styles.primaryActionSubtitle}>Find nearby blood banks</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.secondaryActions}>
          <TouchableOpacity 
            style={[styles.secondaryActionButton, { backgroundColor: colors.secondary + '20', borderColor: colors.secondary }]}
            onPress={handleDonationHistory}
          >
            <History size={20} color={colors.secondary} />
            <Text style={[styles.secondaryActionText, { color: colors.secondary }]}>Donation History</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.infoCard, { backgroundColor: colors.background }]}>
          <Award size={20} color={colors.warning} />
          <View style={styles.infoContent}>
            <Text style={[styles.infoTitle, { color: colors.text }]}>Donation Guidelines</Text>
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>• Wait 3 months between whole blood donations</Text>
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>• Stay hydrated before and after donation</Text>
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>• Maintain good health and proper nutrition</Text>
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>• Get adequate rest before donating</Text>
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>• Eat iron-rich foods regularly</Text>
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>• Avoid alcohol 24 hours before donation</Text>
          </View>
        </View>

        <View style={[styles.benefitsCard, { backgroundColor: colors.background }]}>
          <Heart size={20} color={colors.success} />
          <View style={styles.infoContent}>
            <Text style={[styles.infoTitle, { color: colors.text }]}>Benefits of Donating</Text>
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>• Free health checkup and blood tests</Text>
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>• Helps reduce risk of heart disease</Text>
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>• Burns calories (about 650 per donation)</Text>
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>• Stimulates production of new blood cells</Text>
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>• One donation can save up to 3 lives</Text>
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>• Feel good about helping others</Text>
          </View>
        </View>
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
    donorCard: {
      borderRadius: 12,
      padding: 20,
      marginBottom: 20,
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
      marginBottom: 16,
    },
    donorInfo: {
      flex: 1,
    },
    donorName: {
      fontSize: 20,
      fontWeight: '600',
      marginBottom: 8,
    },
    bloodGroupContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 16,
    },
    bloodGroupText: {
      fontSize: 18,
      fontWeight: '600',
    },
    statusBadge: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
    },
    statusText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    donorDetails: {
      marginBottom: 20,
    },
    detailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
      gap: 12,
    },
    detailText: {
      fontSize: 16,
    },
    availabilityContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 16,
    },
    availabilityLabel: {
      fontSize: 16,
      fontWeight: '600',
    },
    actionsCard: {
      borderRadius: 12,
      padding: 20,
      marginBottom: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    cardTitle: {
      fontSize: 20,
      fontWeight: '600',
      marginBottom: 16,
    },
    primaryActionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      gap: 16,
    },
    actionButtonText: {
      flex: 1,
    },
    primaryActionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: '#FFFFFF',
      marginBottom: 4,
    },
    primaryActionSubtitle: {
      fontSize: 14,
      color: '#FFFFFF',
      opacity: 0.8,
    },
    secondaryActions: {
      marginBottom: 16,
    },
    secondaryActionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderRadius: 8,
      padding: 12,
      gap: 8,
    },
    secondaryActionText: {
      fontSize: 14,
      fontWeight: '600',
    },
    infoCard: {
      flexDirection: 'row',
      borderRadius: 12,
      padding: 16,
      gap: 12,
      marginBottom: 16,
    },
    benefitsCard: {
      flexDirection: 'row',
      borderRadius: 12,
      padding: 16,
      gap: 12,
    },
    infoContent: {
      flex: 1,
    },
    infoTitle: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 8,
    },
    infoText: {
      fontSize: 14,
      marginBottom: 4,
    },
  });

  return (
    <View style={styles.container}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Blood Donation</Text>
        <Text style={styles.headerSubtitle}>Manage your donor profile and save lives</Text>
      </View>

      <View style={styles.content}>
        {renderDonorTab()}
      </View>
    </View>
  );
}