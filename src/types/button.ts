export type ButtonProps = {
  name: {
    type: 'text';
    name: string;
    value: string;
  };
  color: {
    type: 'multiple_choice';
    name: string;
    value: 'purple' | 'gold' | 'silver' | 'primaryDisable' | 'white' | 'outline' | 'text' | 'text';
  };
  size: {
    type: 'multiple_choice';
    name: string;
    value: 'large' | 'small';
  };
  open_in_new_tab: {
    type: 'boolean';
    name: string;
    value: boolean;
  };
  url: {
    type: 'url_slug';
    name: string;
    value: string;
  };
  has_arrow: {
    type: 'boolean';
    name: string;
    value: boolean;
  };
  has_icon: {
    type: 'asset';
    name: string;
    value: object[];
  };
};
