import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  Switch,
  SafeAreaView,
  TextInput,
} from 'react-native';
import {
  User,
  Settings,
  Bell,
  Heart,
  Share2,
  Moon,
  Sun,
  Camera,
  Image as ImageIcon,
  ChevronRight,
  Trash2,
  X,
} from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useRouter } from 'expo-router';
import { Share } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { updateUserProfile, logoutUser } from '../../services/firebaseService';

export default function Profile() {
  const { isDark, toggleTheme, colors } = useTheme();
  const router = useRouter();
  
  // Get user data from global storage
  const userData = global.userData || {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@email.com'
  };
  
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileImage, setProfileImage] = useState('https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg');
  const [editData, setEditData] = useState({
    firstName: userData.firstName || 'John',
    lastName: userData.lastName || 'Doe',
    email: userData.email || 'john.doe@email.com',
    mobile: userData.mobile || '9876543210',
    city: userData.city || 'Mumbai',
    state: userData.state || 'Maharashtra',
    bloodGroup: userData.bloodGroup || 'A+',
  });
  const [notifications, setNotifications] = useState({
    bloodRequests: true,
    emergencyAlerts: true,
    donationReminders: false,
    nearbyDonors: true,
    donationHistory: false,
    systemUpdates: true,
  });

  const handleShare = () => {
    Share.share({
      message: '🩸 Join me on BloodBank+ and help save lives! Download the app and become a blood donor today. Together we can make a difference! 🙏',
      title: 'BloodBank+ - Save Lives Together'
    });
  };

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera permission is required to take photos');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 1,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const handleChooseFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Gallery permission is required to select photos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 1,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const handleProfileImagePress = () => {
    Alert.alert(
      'Update Profile Picture',
      'Choose an option',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Take Photo', onPress: handleTakePhoto },
        { text: 'Choose from Gallery', onPress: handleChooseFromGallery },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => console.log('Deleting account...') },
      ]
    );
  };

  const handleEditProfile = () => {
    setShowEditProfile(true);
  };

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const settingsOptions = [
    { title: 'Account Settings', icon: User, description: 'Manage your account information' },
    { title: 'Privacy Settings', icon: Settings, description: 'Control your privacy preferences' },
    { title: 'Donation Preferences', icon: Heart, description: 'Set your donation preferences' },
    { title: 'Location Settings', icon: Settings, description: 'Manage location permissions' },
    { title: 'Data & Storage', icon: Settings, description: 'Manage app data and storage' },
    { title: 'Help & Support', icon: Settings, description: 'Get help and contact support' },
  ];

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
    },
    header: {
      backgroundColor: isDark ? '#2a2a2a' : '#ffffff',
      paddingVertical: 20,
      paddingHorizontal: 20,
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#333' : '#e0e0e0',
    },
    profileImageContainer: {
      position: 'relative',
      marginBottom: 15,
    },
    profileImage: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: isDark ? '#333' : '#e0e0e0',
    },
    cameraButton: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      backgroundColor: '#dc2626',
      borderRadius: 15,
      width: 30,
      height: 30,
      justifyContent: 'center',
      alignItems: 'center',
    },
    userName: {
      fontSize: 24,
      fontWeight: 'bold',
      color: isDark ? '#ffffff' : '#333333',
      marginBottom: 5,
    },
    userEmail: {
      fontSize: 16,
      color: isDark ? '#cccccc' : '#666666',
    },
    section: {
      backgroundColor: isDark ? '#2a2a2a' : '#ffffff',
      marginTop: 20,
      paddingVertical: 10,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: isDark ? '#ffffff' : '#333333',
      paddingHorizontal: 20,
      paddingVertical: 10,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#333' : '#f0f0f0',
    },
    menuItemContent: {
      flex: 1,
      marginLeft: 15,
    },
    menuItemTitle: {
      fontSize: 16,
      fontWeight: '500',
      color: isDark ? '#ffffff' : '#333333',
    },
    menuItemSubtitle: {
      fontSize: 14,
      color: isDark ? '#cccccc' : '#666666',
      marginTop: 2,
    },
    themeToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 15,
    },
    logoutButton: {
      backgroundColor: '#3b82f6',
      marginHorizontal: 20,
      marginTop: 20,
      marginBottom: 10,
      paddingVertical: 15,
      borderRadius: 10,
      alignItems: 'center',
    },
    logoutButtonText: {
      color: '#ffffff',
      fontSize: 16,
      fontWeight: 'bold',
    },
    deleteButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#dc2626',
      marginHorizontal: 20,
      marginTop: 10,
      marginBottom: 30,
      paddingVertical: 15,
      borderRadius: 10,
      gap: 8,
    },
    deleteButtonText: {
      color: '#ffffff',
      fontSize: 16,
      fontWeight: 'bold',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: isDark ? '#2a2a2a' : '#ffffff',
      borderRadius: 15,
      padding: 20,
      width: '90%',
      maxHeight: '80%',
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: isDark ? '#ffffff' : '#333333',
      marginBottom: 20,
      textAlign: 'center',
    },
    notificationItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#333' : '#f0f0f0',
    },
    notificationText: {
      fontSize: 16,
      color: isDark ? '#ffffff' : '#333333',
      flex: 1,
    },
    closeButton: {
      backgroundColor: '#dc2626',
      paddingVertical: 12,
      paddingHorizontal: 30,
      borderRadius: 8,
      alignItems: 'center',
      marginTop: 20,
    },
    closeButtonText: {
      color: '#ffffff',
      fontSize: 16,
      fontWeight: 'bold',
    },
    settingsItem: {
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#333' : '#f0f0f0',
    },
    settingsTitle: {
      fontSize: 16,
      fontWeight: '500',
      color: isDark ? '#ffffff' : '#333333',
      marginBottom: 5,
    },
    settingsDescription: {
      fontSize: 14,
      color: isDark ? '#cccccc' : '#666666',
    },
    editProfileModal: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    editProfileContent: {
      backgroundColor: isDark ? '#2a2a2a' : '#ffffff',
      borderRadius: 15,
      padding: 20,
      width: '90%',
      maxHeight: '80%',
    },
    editProfileHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
    },
    editProfileTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: isDark ? '#ffffff' : '#333333',
    },
    editProfileCloseButton: {
      padding: 8,
      backgroundColor: isDark ? '#333' : '#f0f0f0',
      borderRadius: 8,
    },
    editProfileInput: {
      borderWidth: 1,
      borderColor: isDark ? '#333' : '#e0e0e0',
      borderRadius: 8,
      paddingHorizontal: 15,
      paddingVertical: 12,
      marginBottom: 15,
      fontSize: 16,
      color: isDark ? '#ffffff' : '#333333',
      backgroundColor: isDark ? '#333' : '#f9f9f9',
    },
    editProfileLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: isDark ? '#ffffff' : '#333333',
      marginBottom: 5,
    },
    editProfileSaveButton: {
      backgroundColor: '#dc2626',
      paddingVertical: 15,
      borderRadius: 8,
      alignItems: 'center',
      marginTop: 10,
    },
    editProfileSaveText: {
      color: '#ffffff',
      fontSize: 16,
      fontWeight: 'bold',
    },
  });

  const handleSaveProfile = () => {
    if (!userData.uid) {
      Alert.alert('Error', 'User not logged in');
      return;
    }

    updateUserProfile(userData.uid, editData).then((result) => {
      if (result.success) {
        // Update global user data
        global.userData = { ...global.userData, ...editData };
        setShowEditProfile(false);
        Alert.alert('Success', 'Profile updated successfully!');
      } else {
        Alert.alert('Error', result.error || 'Failed to update profile');
      }
    });
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            const result = await logoutUser();
            if (result.success) {
              global.userData = null;
              router.replace('/(auth)/login');
            } else {
              Alert.alert('Error', 'Failed to logout');
            }
          }
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.profileImageContainer}
            onPress={handleProfileImagePress}
          >
            <Image
              source={{ uri: profileImage }}
              style={styles.profileImage}
            />
            <View style={styles.cameraButton}>
              <Camera size={16} color="#ffffff" />
            </View>
          </TouchableOpacity>
          <Text style={styles.userName}>{userData.firstName} {userData.lastName}</Text>
          <Text style={styles.userEmail}>{userData.email}</Text>
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          
          <TouchableOpacity style={styles.menuItem} onPress={handleEditProfile}>
            <User size={24} color={isDark ? '#ffffff' : '#333333'} />
            <View style={styles.menuItemContent}>
              <Text style={styles.menuItemTitle}>Edit Profile</Text>
              <Text style={styles.menuItemSubtitle}>Update your personal information</Text>
            </View>
            <ChevronRight size={20} color={isDark ? '#cccccc' : '#666666'} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => setShowNotifications(true)}>
            <Bell size={24} color={isDark ? '#ffffff' : '#333333'} />
            <View style={styles.menuItemContent}>
              <Text style={styles.menuItemTitle}>Notifications</Text>
              <Text style={styles.menuItemSubtitle}>Manage your notification preferences</Text>
            </View>
            <ChevronRight size={20} color={isDark ? '#cccccc' : '#666666'} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={handleShare}>
            <Share2 size={24} color={isDark ? '#ffffff' : '#333333'} />
            <View style={styles.menuItemContent}>
              <Text style={styles.menuItemTitle}>Share App</Text>
              <Text style={styles.menuItemSubtitle}>Help others discover BloodBank+</Text>
            </View>
            <ChevronRight size={20} color={isDark ? '#cccccc' : '#666666'} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => setShowSettings(true)}>
            <Settings size={24} color={isDark ? '#ffffff' : '#333333'} />
            <View style={styles.menuItemContent}>
              <Text style={styles.menuItemTitle}>Settings</Text>
              <Text style={styles.menuItemSubtitle}>App preferences and configuration</Text>
            </View>
            <ChevronRight size={20} color={isDark ? '#cccccc' : '#666666'} />
          </TouchableOpacity>
        </View>



        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          
          <View style={styles.themeToggle}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {isDark ? (
                <Moon size={24} color="#ffffff" />
              ) : (
                <Sun size={24} color="#333333" />
              )}
              <View style={{ marginLeft: 15 }}>
                <Text style={styles.menuItemTitle}>Dark Mode</Text>
                <Text style={styles.menuItemSubtitle}>Toggle dark/light theme</Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: '#767577', true: '#dc2626' }}
              thumbColor={isDark ? '#ffffff' : '#f4f3f4'}
            />
          </View>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>

        {/* Delete Account */}
        <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
          <Trash2 size={20} color="#ffffff" />
          <Text style={styles.deleteButtonText}>Delete Account</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Notifications Modal */}
      <Modal
        visible={showNotifications}
        transparent
        animationType="slide"
        onRequestClose={() => setShowNotifications(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Notification Settings</Text>
            
            <ScrollView>
              <View style={styles.notificationItem}>
                <Text style={styles.notificationText}>Blood Request Alerts</Text>
                <Switch
                  value={notifications.bloodRequests}
                  onValueChange={() => toggleNotification('bloodRequests')}
                  trackColor={{ false: '#767577', true: '#dc2626' }}
                />
              </View>

              <View style={styles.notificationItem}>
                <Text style={styles.notificationText}>Emergency Alerts</Text>
                <Switch
                  value={notifications.emergencyAlerts}
                  onValueChange={() => toggleNotification('emergencyAlerts')}
                  trackColor={{ false: '#767577', true: '#dc2626' }}
                />
              </View>

              <View style={styles.notificationItem}>
                <Text style={styles.notificationText}>Donation Reminders</Text>
                <Switch
                  value={notifications.donationReminders}
                  onValueChange={() => toggleNotification('donationReminders')}
                  trackColor={{ false: '#767577', true: '#dc2626' }}
                />
              </View>

              <View style={styles.notificationItem}>
                <Text style={styles.notificationText}>Nearby Donors</Text>
                <Switch
                  value={notifications.nearbyDonors}
                  onValueChange={() => toggleNotification('nearbyDonors')}
                  trackColor={{ false: '#767577', true: '#dc2626' }}
                />
              </View>

              <View style={styles.notificationItem}>
                <Text style={styles.notificationText}>Donation History Updates</Text>
                <Switch
                  value={notifications.donationHistory}
                  onValueChange={() => toggleNotification('donationHistory')}
                  trackColor={{ false: '#767577', true: '#dc2626' }}
                />
              </View>

              <View style={styles.notificationItem}>
                <Text style={styles.notificationText}>System Updates</Text>
                <Switch
                  value={notifications.systemUpdates}
                  onValueChange={() => toggleNotification('systemUpdates')}
                  trackColor={{ false: '#767577', true: '#dc2626' }}
                />
              </View>
            </ScrollView>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowNotifications(false)}
            >
              <Text style={styles.closeButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Settings Modal */}
      <Modal
        visible={showSettings}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSettings(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Settings</Text>
            
            <ScrollView>
              {settingsOptions.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.settingsItem}
                  onPress={() => console.log(`Opening ${option.title}...`)}
                >
                  <Text style={styles.settingsTitle}>{option.title}</Text>
                  <Text style={styles.settingsDescription}>{option.description}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowSettings(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Edit Profile Modal */}
      <Modal
        visible={showEditProfile}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEditProfile(false)}
      >
        <View style={styles.editProfileModal}>
          <View style={styles.editProfileContent}>
            <View style={styles.editProfileHeader}>
              <Text style={styles.editProfileTitle}>Edit Profile</Text>
              <TouchableOpacity
                style={styles.editProfileCloseButton}
                onPress={() => setShowEditProfile(false)}
              >
                <X size={20} color={isDark ? '#ffffff' : '#333333'} />
              </TouchableOpacity>
            </View>
            
            <ScrollView>
              <Text style={styles.editProfileLabel}>First Name</Text>
              <TextInput
                style={styles.editProfileInput}
                value={editData.firstName}
                onChangeText={(text) => setEditData(prev => ({ ...prev, firstName: text }))}
                placeholder="First Name"
                placeholderTextColor={isDark ? '#888' : '#666'}
              />

              <Text style={styles.editProfileLabel}>Last Name</Text>
              <TextInput
                style={styles.editProfileInput}
                value={editData.lastName}
                onChangeText={(text) => setEditData(prev => ({ ...prev, lastName: text }))}
                placeholder="Last Name"
                placeholderTextColor={isDark ? '#888' : '#666'}
              />

              <Text style={styles.editProfileLabel}>Email</Text>
              <TextInput
                style={styles.editProfileInput}
                value={editData.email}
                onChangeText={(text) => setEditData(prev => ({ ...prev, email: text }))}
                placeholder="Email"
                placeholderTextColor={isDark ? '#888' : '#666'}
                keyboardType="email-address"
              />

              <Text style={styles.editProfileLabel}>Mobile</Text>
              <TextInput
                style={styles.editProfileInput}
                value={editData.mobile}
                onChangeText={(text) => setEditData(prev => ({ ...prev, mobile: text }))}
                placeholder="Mobile"
                placeholderTextColor={isDark ? '#888' : '#666'}
                keyboardType="phone-pad"
              />

              <Text style={styles.editProfileLabel}>City</Text>
              <TextInput
                style={styles.editProfileInput}
                value={editData.city}
                onChangeText={(text) => setEditData(prev => ({ ...prev, city: text }))}
                placeholder="City"
                placeholderTextColor={isDark ? '#888' : '#666'}
              />

              <Text style={styles.editProfileLabel}>State</Text>
              <TextInput
                style={styles.editProfileInput}
                value={editData.state}
                onChangeText={(text) => setEditData(prev => ({ ...prev, state: text }))}
                placeholder="State"
                placeholderTextColor={isDark ? '#888' : '#666'}
              />

              <Text style={styles.editProfileLabel}>Blood Group</Text>
              <TextInput
                style={styles.editProfileInput}
                value={editData.bloodGroup}
                onChangeText={(text) => setEditData(prev => ({ ...prev, bloodGroup: text }))}
                placeholder="Blood Group"
                placeholderTextColor={isDark ? '#888' : '#666'}
              />

              <TouchableOpacity
                style={styles.editProfileSaveButton}
                onPress={handleSaveProfile}
              >
                <Text style={styles.editProfileSaveText}>Save Changes</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}