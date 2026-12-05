
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';

const books = [
  {
    id: '1',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    image: 'https://covers.openlibrary.org/b/id/7222246-L.jpg',
  },
  {
    id: '2',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    image: 'https://covers.openlibrary.org/b/id/8231856-L.jpg',
  },
  {
    id: '3',
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    image: 'https://covers.openlibrary.org/b/id/6979861-L.jpg',
  },
];

export default function App() {
  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Text style={styles.logo}>Bookie.</Text>
        <Text style={styles.headerIcon}>♡</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.welcome}>Discover your next</Text>
        <Text style={styles.heading}>favorite book ✨</Text>

        <TextInput
          style={styles.search}
          placeholder="Search books, authors..."
          placeholderTextColor="#999"
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popular Books</Text>
          <Text style={styles.seeAll}>See all</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {books.map((book) => (
            <TouchableOpacity key={book.id} style={styles.bookCard}>
              <Image
                source={{ uri: book.image }}
                style={styles.bookCover}
                resizeMode="cover"
              />
              <Text style={styles.bookTitle}>{book.title}</Text>
              <Text style={styles.author}>{book.author}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>Your personal reading space</Text>
          <Text style={styles.bannerText}>
            Save your favourite books and add your own notes.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Your Reading Journey</Text>
        <Text style={styles.description}>
          Discover books, collect favourites and keep personal memories
          with every book you read.
        </Text>
      </ScrollView>

      <View style={styles.bottomNav}>
        <Text style={styles.activeTab}>⌂  Home</Text>
        <Text style={styles.tab}>♡  Favourites</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF8F5',
    paddingTop: 55,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingBottom: 25,
  },
  logo: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#7353A6',
  },
  headerIcon: {
    fontSize: 30,
    color: '#7353A6',
  },
  welcome: {
    fontSize: 23,
    color: '#444',
    marginHorizontal: 22,
  },
  heading: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#302342',
    marginHorizontal: 22,
    marginBottom: 22,
  },
  search: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 22,
    padding: 15,
    borderRadius: 14,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#EEE8F4',
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 22,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#302342',
    marginHorizontal: 22,
    marginBottom: 15,
  },
  seeAll: {
    color: '#7353A6',
    fontWeight: '600',
  },
  bookCard: {
    width: 145,
    marginLeft: 22,
    marginBottom: 25,
  },
  bookCover: {
    width: 145,
    height: 195,
    borderRadius: 12,
    backgroundColor: '#E9E3EF',
  },
  bookTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#302342',
    marginTop: 10,
  },
  author: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
  },
  banner: {
    backgroundColor: '#EAE1F4',
    marginHorizontal: 22,
    padding: 20,
    borderRadius: 16,
    marginBottom: 28,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#493467',
  },
  bannerText: {
    fontSize: 14,
    color: '#665477',
    marginTop: 7,
    lineHeight: 21,
  },
  description: {
    marginHorizontal: 22,
    marginBottom: 25,
    color: '#777',
    lineHeight: 22,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    paddingVertical: 17,
    borderTopWidth: 1,
    borderTopColor: '#EEE8F4',
  },
  activeTab: {
    color: '#7353A6',
    fontWeight: 'bold',
    fontSize: 15,
  },
  tab: {
    color: '#999',
    fontSize: 15,
  },
});
