import React from 'react';

// ダミーの型定義
type Category = {
  id: number;
  name: string;
};

type Props = {
  categories: Category[];
};

const CategoryList = ({ categories }: Props) => {
  return <div></div>;
};

export default CategoryList;
