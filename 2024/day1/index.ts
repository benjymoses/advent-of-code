import * as fs from "fs";

/**
 * OPTIMIZATION: Input Caching
 * 
 * Previous implementation:
 * - Both part1 and part2 called getInput(fileName) independently
 * - This caused the file to be read, parsed, and sorted twice
 * - Time complexity: 2 × (O(n) read + O(n log n) sort) = O(n log n) but executed twice
 * 
 * New implementation:
 * - Cache stores parsed and sorted input data by filename
 * - First call parses and sorts, subsequent calls return cached result
 * - Performance improvement: Eliminates redundant file I/O and sorting operations
 * - Memory trade-off: Small memory overhead for cache vs. significant time savings
 */
const inputCache = new Map<string, { leftList: number[], rightList: number[] }>();

const getInput = (fileName: string) => {
  // Check cache first to avoid redundant parsing
  if (inputCache.has(fileName)) {
    return inputCache.get(fileName)!;
  }

  const input = fs.readFileSync(fileName, "utf-8").split("\n");

  let leftList: number[] = [];
  let rightList: number[] = [];

  input.forEach((line) => {
    const numbers = line.split("   ");
    leftList.push(parseInt(numbers[0]));
    rightList.push(parseInt(numbers[1]));
  });

  /**
   * OPTIMIZATION: Explicit Numeric Sorting
   * 
   * Previous implementation:
   * leftList = leftList.sort();
   * rightList = rightList.sort();
   * 
   * Problem: JavaScript's default sort() converts elements to strings and compares
   * them lexicographically. For numbers, this produces incorrect results:
   * - [1, 10, 2, 20].sort() returns [1, 10, 2, 20] (string order)
   * - Expected: [1, 2, 10, 20] (numeric order)
   * 
   * New implementation:
   * - Uses explicit comparator (a, b) => a - b for numeric sorting
   * - Guarantees correct ascending numeric order
   * - Returns negative when a < b, positive when a > b, zero when equal
   * - Code quality: More explicit and prevents subtle bugs
   */
  leftList = leftList.sort((a, b) => a - b);
  rightList = rightList.sort((a, b) => a - b);

  const result = { leftList, rightList };
  inputCache.set(fileName, result);
  return result;
};

/**
 * OPTIMIZATION: Use reduce() for Cleaner Summation
 * 
 * Previous implementation:
 * let result = 0;
 * for (let i = 0; i < leftList.length; i++) {
 *   result += Math.abs(leftList[i] - rightList[i]);
 * }
 * 
 * Issues with previous approach:
 * - Imperative style with manual index tracking
 * - Mutable accumulator variable (let result = 0)
 * - More verbose (5 lines vs 3 lines)
 * 
 * New implementation:
 * - Uses functional reduce() for declarative summation
 * - Eliminates manual index management and off-by-one error risk
 * - More concise and expressive of intent ("sum the differences")
 * - Immutable pattern: accumulator passed through function chain
 * - Code quality: Modern JavaScript best practice for array aggregation
 * - Performance: Same O(n) time complexity, but cleaner code
 */
const part1 = (fileName: string) => {
  const { leftList, rightList } = getInput(fileName);

  const result = leftList.reduce((sum, leftValue, index) => {
    return sum + Math.abs(leftValue - rightList[index]);
  }, 0);

  console.log(`Part 1 answer: ${result}`);
};

/**
 * OPTIMIZATION: Map-Based Frequency Counter + Strict Equality
 * 
 * Previous implementation (O(n²) time complexity):
 * let result = 0;
 * leftList.forEach((element) => {
 *   const elementCounter = rightList.filter(
 *     (rightElement) => rightElement == element
 *   ).length;
 *   result += element * elementCounter;
 * });
 * 
 * Critical performance problems:
 * - Time Complexity: O(n²) - for each of n elements in leftList, filters through
 *   all n elements in rightList
 * - For input size n=1000: ~1,000,000 operations
 * - Used loose equality (==) which can cause type coercion bugs
 * - Creates intermediate filtered array on each iteration (memory overhead)
 * 
 * New implementation (O(n) time complexity):
 * - Step 1: Build frequency map of rightList in O(n) time
 * - Step 2: For each element in leftList, lookup frequency in O(1) time
 * - Total Time Complexity: O(n) + O(n) = O(n)
 * - For input size n=1000: ~2,000 operations (500× faster!)
 * 
 * Performance metrics:
 * - n=100: Old ~10,000 ops vs New ~200 ops (50× faster)
 * - n=1,000: Old ~1,000,000 ops vs New ~2,000 ops (500× faster)
 * - n=10,000: Old ~100,000,000 ops vs New ~20,000 ops (5,000× faster)
 * 
 * Additional improvements:
 * - Uses strict equality (===) instead of loose equality (==)
 * - Eliminates type coercion risks (e.g., 5 == "5" is true, 5 === "5" is false)
 * - More idiomatic JavaScript with Map data structure
 * - Space complexity: O(k) where k = unique elements in rightList (typically k << n)
 */
const part2 = (fileName: string) => {
  const { leftList, rightList } = getInput(fileName);

  // Build frequency map: O(n) time, O(k) space where k = unique elements
  const frequencyMap = new Map<number, number>();
  rightList.forEach((num) => {
    frequencyMap.set(num, (frequencyMap.get(num) || 0) + 1);
  });

  // Calculate result using frequency lookups: O(n) time with O(1) lookups
  const result = leftList.reduce((sum, element) => {
    const elementCounter = frequencyMap.get(element) || 0;
    return sum + (element * elementCounter);
  }, 0);

  console.log(`Part 2 answer: ${result}`);
};

part1("day1/input.txt");
part2("day1/input.txt");
