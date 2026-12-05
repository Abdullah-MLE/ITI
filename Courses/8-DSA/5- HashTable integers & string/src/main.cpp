// Hashing

#include <iostream>
#include <string>
using namespace std;

class Node {
 public:
  int data;
  Node* next;
  Node(int data) {
    this->next = nullptr;
    this->data = data;
  }
};

class HashTable {
  int size;
  // pointer to pointer to (array of) Node(s)
  Node** table;

 public:
  HashTable(int size) {
    this->size = size;
    // creating the table of nodes
    table = new Node*[size];
    // make all the array nulls
    for (int i = 0; i < size; i++) {
      table[i] = nullptr;
    }
  }
  int hashFunction(int key) { return key % this->size; }

  void insert(int key) {
    int index = hashFunction(key);
    Node* newNode = new Node(key);
    newNode->next = table[index];
    table[index] = newNode;
  }

  bool search(int key) {
    int index = hashFunction(key);
    Node* cur = table[index];
    while (cur && cur->data != key) {
      cur = cur->next;
    }
    if (cur && cur->data == key) return true;
    return false;
  }

  void display() {
    for (int i = 0; i < size; i++) {
      Node* cur = table[i];
      cout << "\nindex: " << i << " ";
      while (cur) {
        cout << cur->data << " --> ";
        cur = cur->next;
      }
    }
  }

  ~HashTable() {}
};

class DictNode {
 public:
  string key;
  string value;
  DictNode* next;
  DictNode(string key, string value) {
    this->next = nullptr;
    this->key = key;
    this->value = value;
  }
};

class dictionary {
  int size;
  // pointer to pointer to (array of) Node(s)
  DictNode** table;

 public:
  dictionary(int size) {
    this->size = size;
    // creating the table of nodes
    table = new DictNode*[size];
    // make all the array nulls
    for (int i = 0; i < size; i++) {
      table[i] = nullptr;
    }
  }
  int hashFunction(string key) {
    int hashValue = 0;
    for (char c : key) {
      hashValue = hashValue * 3 + c;
    }
    return hashValue % size;
  }

  void insert(string key, string value) {
    int index = hashFunction(key);
    DictNode* cur = table[index];
    while (cur && cur->key != key) {
      cur = cur->next;
    }
    if (cur) {
      cur->value = value;
      return;
    }

    DictNode* newNode = new DictNode(key, value);
    newNode->next = table[index];
    table[index] = newNode;
  }

  string search(string key) {
    int index = hashFunction(key);
    DictNode* cur = table[index];
    while (cur && cur->key != key) {
      cur = cur->next;
    }
    if (cur && cur->key == key) return cur->value;
    return "false";
  }

  void display() {
    for (int i = 0; i < size; i++) {
      DictNode* cur = table[i];
      cout << "\nindex: " << i << " ";
      while (cur) {
        cout << cur->key << " : " << cur->value << " , ";
        cur = cur->next;
      }
    }
  }

  ~dictionary() {}
};

// int main() {
//   HashTable a(10);
//   a.insert(15);
//   a.insert(10);
//   a.insert(115);  // Collision
//   a.insert(215);  // Collision
//   a.search(215) ? cout << "Found" << endl : cout << "Not Found" << endl;
//   a.search(10) ? cout << "Found" << endl : cout << "Not Found" << endl;
//   a.search(115) ? cout << "Found" << endl : cout << "Not Found" << endl;
//   a.search(15) ? cout << "Found" << endl : cout << "Not Found" << endl;
//   a.search(13) ? cout << "Found" << endl : cout << "Not Found" << endl;
//   a.display();
//   return 0;
// }

int main() {
  dictionary a(10);
  a.insert("name", "mina");
  a.insert("abc", "ahmed");
  a.insert("bac", "mark");
  a.insert("age", "30");
  cout << a.search("name") << endl;  // mina
  cout << a.search("abc") << endl;   // ahmed
  cout << a.search("bac") << endl;   // mark
  cout << a.search("age") << endl;   // 30

  a.insert("age", "60");
  a.insert("abc", "mina");

  cout << a.search("name") << endl;  // mina
  cout << a.search("abc") << endl;   // mina
  cout << a.search("bac") << endl;   // mark
  cout << a.search("age") << endl;   // 60

  a.display();

  cout << "Hello world!" << endl;
  return 0;
}