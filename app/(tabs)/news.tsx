import { Redirect } from 'expo-router';

export default function NewsRedirect() {
  return <Redirect href={{ pathname: '/(tabs)/guide', params: { view: 'news' } }} />;
}
