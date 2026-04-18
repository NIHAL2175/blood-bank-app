import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  RefreshControl,
  Modal,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Heart, TrendingUp, Users, Activity, MapPin, Calendar, Award, Bell, Plus, ChartBar as BarChart3, Clock, Shield, X, Star, Share2 } from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useApp } from '@/contexts/AppContext';
import { useRouter } from 'expo-router';

export default function DashboardScreen() {
  const { colors, isDark } = useTheme();
  const { getActiveRequestsCount, getAvailableDonorsCount, getUrgentCasesCount, achievements } = useApp();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const [selectedAchievement, setSelectedAchievement] = useState<any>(null);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      Alert.alert('Refreshed', 'Dashboard data updated successfully!');
    }, 2000);
  };

  const handleStatCardPress = (type: 'active' | 'donors' | 'urgent') => {
    switch (type) {
      case 'active':
        Alert.alert(
          'Active Requests',
          `There are currently ${getActiveRequestsCount()} active blood requests in the system.\n\nThese requests are from patients who urgently need blood donations.`,
          [
            { text: 'View All', onPress: () => router.push('/(tabs)/requests') },
            { text: 'OK' }
          ]
        );
        break;
      case 'donors':
        Alert.alert(
          'Available Donors',
          `There are ${getAvailableDonorsCount()} registered blood donors available in your area.\n\nThese donors have indicated they are ready to donate blood when needed.`,
          [
            { text: 'Find Donors', onPress: () => router.push('/(tabs)/search') },
            { text: 'OK' }
          ]
        );
        break;
      case 'urgent':
        router.push({
          pathname: '/(tabs)/requests',
          params: { showUrgentOnly: 'true' }
        });
        break;
    }
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'emergency':
        router.push('/create-request');
        break;
      case 'donate':
        router.push('/(tabs)/donate');
        break;
      case 'find':
        router.push('/(tabs)/search');
        break;
      case 'history':
        Alert.alert(
          'Donation History',
          'You haven\'t donated blood yet.\n\nAs a new user, you can start your donation journey by:\n• Finding nearby blood banks\n• Registering as a donor\n• Scheduling your first donation\n\nEach donation can save up to 3 lives!',
          [
            { text: 'Start Donating', onPress: () => router.push('/(tabs)/donate') },
            { text: 'OK' }
          ]
        );
        break;
    }
  };

  const handleAchievementPress = (achievement: any) => {
    setSelectedAchievement(achievement);
    setShowAchievementModal(true);
  };

  const renderAchievementModal = () => (
    <Modal
      visible={showAchievementModal}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowAchievementModal(false)}
    >
      <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
        <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Achievement Details</Text>
          <TouchableOpacity
            style={[styles.modalCloseButton, { backgroundColor: colors.surface }]}
            onPress={() => setShowAchievementModal(false)}
          >
            <X size={20} color={colors.text} />
          </TouchableOpacity>
        </View>
        
        {selectedAchievement && (
          <ScrollView style={styles.modalContent}>
            <View style={[styles.achievementDetailCard, { backgroundColor: colors.surface }]}>
              <View style={styles.achievementDetailHeader}>
                <View style={[styles.achievementDetailIcon, { backgroundColor: selectedAchievement.unlocked ? colors.success + '20' : colors.textSecondary + '20' }]}>
                  {selectedAchievement.icon === 'heart' && <Heart size={32} color={selectedAchievement.unlocked ? colors.success : colors.textSecondary} />}
                  {selectedAchievement.icon === 'map-pin' && <MapPin size={32} color={selectedAchievement.unlocked ? colors.success : colors.textSecondary} />}
                  {selectedAchievement.icon === 'clock' && <Clock size={32} color={selectedAchievement.unlocked ? colors.success : colors.textSecondary} />}
                  {selectedAchievement.icon === 'users' && <Users size={32} color={selectedAchievement.unlocked ? colors.success : colors.textSecondary} />}
                  {selectedAchievement.icon === 'calendar' && <Calendar size={32} color={selectedAchievement.unlocked ? colors.success : colors.textSecondary} />}
                  {selectedAchievement.icon === 'share-2' && <Share2 size={32} color={selectedAchievement.unlocked ? colors.success : colors.textSecondary} />}
                </View>
                <View style={styles.achievementDetailInfo}>
                  <Text style={[styles.achievementDetailTitle, { color: colors.text }]}>{selectedAchievement.title}</Text>
                  <Text style={[styles.achievementDetailDescription, { color: colors.textSecondary }]}>{selectedAchievement.description}</Text>
                  <View style={styles.achievementProgress}>
                    <Text style={[styles.progressText, { color: colors.text }]}>
                      Progress: {selectedAchievement.progress}/{selectedAchievement.total}
                    </Text>
                    <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                      <View 
                        style={[
                          styles.progressFill, 
                          { 
                            backgroundColor: selectedAchievement.unlocked ? colors.success : colors.primary,
                            width: `${(selectedAchievement.progress / selectedAchievement.total) * 100}%`
                          }
                        ]} 
                      />
                    </View>
                  </View>
                </View>
              </View>
              
              <Text style={[styles.achievementDetailText, { color: colors.text }]}>{selectedAchievement.details}</Text>
              
              {selectedAchievement.unlocked ? (
                <View style={[styles.unlockedBadge, { backgroundColor: colors.success + '20' }]}>
                  <Star size={16} color={colors.success} />
                  <Text style={[styles.unlockedText, { color: colors.success }]}>Achievement Unlocked!</Text>
                </View>
              ) : (
                <View style={[styles.lockedBadge, { backgroundColor: colors.textSecondary + '20' }]}>
                  <Clock size={16} color={colors.textSecondary} />
                  <Text style={[styles.lockedText, { color: colors.textSecondary }]}>Keep going to unlock this achievement!</Text>
                </View>
              )}
            </View>
          </ScrollView>
        )}
      </View>
    </Modal>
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
    },
    headerContent: {
      alignItems: 'center',
    },
    headerTop: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#FFFFFF',
      marginLeft: 8,
    },
    headerSubtitle: {
      fontSize: 14,
      color: '#FEE2E2',
      textAlign: 'center',
    },
    statsContainer: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      paddingVertical: 16,
      gap: 12,
    },
    statCard: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    statIcon: {
      marginBottom: 8,
    },
    statNumber: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 4,
    },
    statLabel: {
      fontSize: 12,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    content: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 20,
    },
    quickActionsSection: {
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
    quickActionsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    quickActionCard: {
      flex: 1,
      minWidth: '45%',
      backgroundColor: colors.background,
      borderRadius: 8,
      padding: 16,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    quickActionIcon: {
      marginBottom: 8,
    },
    quickActionTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
      textAlign: 'center',
      marginBottom: 4,
    },
    quickActionSubtitle: {
      fontSize: 12,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    achievementsSection: {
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
    achievementItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    achievementIcon: {
      marginRight: 12,
    },
    achievementContent: {
      flex: 1,
    },
    achievementTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 4,
    },
    achievementDescription: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    emergencyBanner: {
      backgroundColor: colors.error,
      borderRadius: 12,
      padding: 16,
      marginBottom: 20,
      flexDirection: 'row',
      alignItems: 'center',
    },
    emergencyIcon: {
      marginRight: 12,
    },
    emergencyContent: {
      flex: 1,
    },
    emergencyTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#FFFFFF',
      marginBottom: 4,
    },
    emergencyText: {
      fontSize: 14,
      color: '#FFFFFF',
      opacity: 0.9,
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
    achievementDetailCard: {
      borderRadius: 12,
      padding: 20,
    },
    achievementDetailHeader: {
      flexDirection: 'row',
      marginBottom: 16,
    },
    achievementDetailIcon: {
      width: 60,
      height: 60,
      borderRadius: 30,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
    },
    achievementDetailInfo: {
      flex: 1,
    },
    achievementDetailTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      marginBottom: 4,
    },
    achievementDetailDescription: {
      fontSize: 14,
      marginBottom: 12,
    },
    achievementProgress: {
      marginTop: 8,
    },
    progressText: {
      fontSize: 12,
      fontWeight: '600',
      marginBottom: 4,
    },
    progressBar: {
      height: 6,
      borderRadius: 3,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 3,
    },
    achievementDetailText: {
      fontSize: 16,
      lineHeight: 24,
      marginBottom: 16,
    },
    unlockedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderRadius: 8,
      gap: 8,
    },
    unlockedText: {
      fontSize: 14,
      fontWeight: '600',
    },
    lockedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderRadius: 8,
      gap: 8,
    },
    lockedText: {
      fontSize: 14,
      fontWeight: '600',
    },
  });

  return (
    <ScrollView 
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <StatusBar style={isDark ? "light" : "dark"} />
      
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerTop}>
            <Heart size={24} color="#FFFFFF" />
            <Text style={styles.headerTitle}>Blood Bank Dashboard</Text>
          </View>
          <Text style={styles.headerSubtitle}>Saving lives together, one donation at a time</Text>
        </View>
      </View>

      {/* Live Interactive Stats */}
      <View style={styles.statsContainer}>
        <TouchableOpacity 
          style={styles.statCard}
          onPress={() => handleStatCardPress('active')}
          activeOpacity={0.7}
        >
          <TrendingUp size={24} color={colors.primary} style={styles.statIcon} />
          <Text style={styles.statNumber}>{getActiveRequestsCount()}</Text>
          <Text style={styles.statLabel}>Active Requests</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.statCard}
          onPress={() => handleStatCardPress('donors')}
          activeOpacity={0.7}
        >
          <Users size={24} color={colors.success} style={styles.statIcon} />
          <Text style={styles.statNumber}>{getAvailableDonorsCount()}</Text>
          <Text style={styles.statLabel}>Available Donors</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.statCard}
          onPress={() => handleStatCardPress('urgent')}
          activeOpacity={0.7}
        >
          <Activity size={24} color={colors.error} style={styles.statIcon} />
          <Text style={styles.statNumber}>{getUrgentCasesCount()}</Text>
          <Text style={styles.statLabel}>Urgent Cases</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* Emergency Banner */}
        <TouchableOpacity 
          style={styles.emergencyBanner}
          onPress={() => handleQuickAction('emergency')}
          activeOpacity={0.8}
        >
          <Bell size={24} color="#FFFFFF" style={styles.emergencyIcon} />
          <View style={styles.emergencyContent}>
            <Text style={styles.emergencyTitle}>Emergency Blood Needed</Text>
            <Text style={styles.emergencyText}>Tap to create urgent request</Text>
          </View>
        </TouchableOpacity>

        {/* Quick Actions */}
        <View style={styles.quickActionsSection}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity 
              style={styles.quickActionCard}
              onPress={() => handleQuickAction('donate')}
              activeOpacity={0.7}
            >
              <Heart size={24} color={colors.primary} style={styles.quickActionIcon} />
              <Text style={styles.quickActionTitle}>Donate Blood</Text>
              <Text style={styles.quickActionSubtitle}>Register as donor</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickActionCard}
              onPress={() => handleQuickAction('find')}
              activeOpacity={0.7}
            >
              <Users size={24} color={colors.secondary} style={styles.quickActionIcon} />
              <Text style={styles.quickActionTitle}>Find Donors</Text>
              <Text style={styles.quickActionSubtitle}>Search nearby</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickActionCard}
              onPress={() => router.push('/create-request')}
              activeOpacity={0.7}
            >
              <Plus size={24} color={colors.error} style={styles.quickActionIcon} />
              <Text style={styles.quickActionTitle}>Create Request</Text>
              <Text style={styles.quickActionSubtitle}>Need blood urgently</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickActionCard}
              onPress={() => handleQuickAction('history')}
              activeOpacity={0.7}
            >
              <BarChart3 size={24} color={colors.success} style={styles.quickActionIcon} />
              <Text style={styles.quickActionTitle}>My History</Text>
              <Text style={styles.quickActionSubtitle}>View donations</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Community Achievements */}
        <View style={styles.achievementsSection}>
          <Text style={styles.sectionTitle}>Community Achievements</Text>
          
          {achievements.map((achievement) => (
            <TouchableOpacity 
              key={achievement.id}
              style={styles.achievementItem}
              onPress={() => handleAchievementPress(achievement)}
              activeOpacity={0.7}
            >
              <View style={styles.achievementIcon}>
                {achievement.icon === 'heart' && <Heart size={20} color={achievement.unlocked ? colors.success : colors.textSecondary} />}
                {achievement.icon === 'map-pin' && <MapPin size={20} color={achievement.unlocked ? colors.success : colors.textSecondary} />}
                {achievement.icon === 'clock' && <Clock size={20} color={achievement.unlocked ? colors.success : colors.textSecondary} />}
                {achievement.icon === 'users' && <Users size={20} color={achievement.unlocked ? colors.success : colors.textSecondary} />}
                {achievement.icon === 'calendar' && <Calendar size={20} color={achievement.unlocked ? colors.success : colors.textSecondary} />}
                {achievement.icon === 'share-2' && <Share2 size={20} color={achievement.unlocked ? colors.success : colors.textSecondary} />}
              </View>
              <View style={styles.achievementContent}>
                <Text style={styles.achievementTitle}>{achievement.title}</Text>
                <Text style={styles.achievementDescription}>{achievement.description}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {renderAchievementModal()}
    </ScrollView>
  );
}